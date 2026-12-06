"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  CheckCircle2,
  Copy,
  Droplets,
  Edit3,
  ExternalLink,
  ImagePlus,
  Info,
  Leaf,
  Loader2,
  MapPin,
  Navigation,
  Printer,
  QrCode,
  Share2,
  Sprout,
  Trash2,
  TreePine,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { getMunicipality } from "@/lib/municipalities";
import { qrDeepLink } from "@/lib/qr";
import { compressImage } from "@/lib/image";
import { lastWateredForSite, siteWateringState } from "@/lib/site";
import { formatDate, formatNumber, todayISO } from "@/lib/utils";
import { formatCoordinate } from "@/lib/geo";
import type { Campaign } from "@/lib/types";
import { Badge, Modal, Progress } from "./ui";
import SpeciesBadges from "./SpeciesBadges";
import SiteWateringCard from "./SiteWateringCard";
import SiteCareTimeline from "./SiteCareTimeline";
import SiteShareCard from "./SiteShareCard";

const STATUS: Record<
  Campaign["status"],
  { ar: string; en: string; tone: "amber" | "mint" | "forest" }
> = {
  planned: { ar: "مخططة", en: "Planned", tone: "amber" },
  active: { ar: "نشطة", en: "Active", tone: "mint" },
  completed: { ar: "مكتملة", en: "Completed", tone: "forest" },
};

const REPORT_CHIPS = [
  { ar: "بحاجة للسقي", en: "Needs watering" },
  { ar: "تلف أو كسر", en: "Damage or breakage" },
  { ar: "إصابة بآفات", en: "Pest infestation" },
  { ar: "نفايات حول الموقع", en: "Litter around site" },
];

/** Full site card shown when a campaign QR code is scanned or its code entered. */
export default function CampaignSite({ campaignId }: { campaignId: string }) {
  const {
    t,
    lang,
    user,
    findCampaign,
    trees,
    activities,
    closeModal,
    openModal,
    isStateAdmin,
    deleteSite,
    deleteTree,
    addSitePhoto,
    reportSiteIssue,
    notify,
  } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoNote, setPhotoNote] = useState("");
  const [reportNote, setReportNote] = useState("");
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [waterInterval, setWaterInterval] = useState(6);
  const fileRef = useRef<HTMLInputElement>(null);
  const campaign = findCampaign(campaignId);

  useEffect(() => {
    try {
      const stored = Number(
        window.localStorage.getItem("hamalati-watering-interval"),
      );
      if ([4, 5, 6, 7].includes(stored)) setWaterInterval(stored);
    } catch {
      // Ignore unavailable storage.
    }
  }, []);

  const changeWaterInterval = (value: number) => {
    setWaterInterval(value);
    try {
      window.localStorage.setItem("hamalati-watering-interval", String(value));
    } catch {
      // Ignore unavailable storage.
    }
  };

  const siteTrees = useMemo(
    () => (campaign ? trees.filter((tr) => tr.campaignId === campaign.id) : []),
    [campaign, trees],
  );

  const species = useMemo(() => {
    const counts = new Map<string, { ar: string; en: string; count: number }>();
    siteTrees.forEach((tree) => {
      const key = `${tree.speciesAr}|${tree.speciesEn}`;
      const entry = counts.get(key) ?? {
        ar: tree.speciesAr,
        en: tree.speciesEn,
        count: 0,
      };
      entry.count += 1;
      counts.set(key, entry);
    });
    if (counts.size === 0 && campaign?.speciesList) {
      campaign.speciesList.forEach((row) => {
        counts.set(`${row.speciesAr}|${row.speciesEn}`, {
          ar: row.speciesAr,
          en: row.speciesEn,
          count: row.count,
        });
      });
    }
    return [...counts.values()].sort((a, b) => b.count - a.count);
  }, [siteTrees, campaign]);

  const lastWatered = useMemo(
    () =>
      campaign
        ? lastWateredForSite(campaign, siteTrees, activities)
        : null,
    [campaign, siteTrees, activities],
  );
  const watering = useMemo(
    () => siteWateringState(lastWatered, waterInterval),
    [lastWatered, waterInterval],
  );

  if (!campaign) {
    return (
      <Modal
        open
        onClose={closeModal}
        title={t("بطاقة موقع التشجير", "Planting site card")}
        icon={<MapPin className="size-5" />}
        size="sm"
      >
        <p className="py-6 text-center text-[12px] text-charcoal/50">
          {t(
            "لم نجد حملة بهذا الرمز. تأكد من رمز الموقع ثم أعد المحاولة.",
            "No campaign found with this code. Check the site code and try again.",
          )}
        </p>
      </Modal>
    );
  }

  const canManageSite =
    !!user &&
    (isStateAdmin ||
      (user.role === "municipality_admin" &&
        user.municipalityId === campaign.municipalityId));
  const canDeleteSite = canManageSite;

  const handleDelete = async () => {
    if (!canDeleteSite || deleting) return;
    setDeleting(true);
    const deleted = await deleteSite(campaign.id);
    if (!deleted) {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleDeleteTree = async (treeId: string) => {
    if (!canManageSite) return;
    const confirmed = window.confirm(
      t(
        `حذف الشجرة ${treeId} نهائياً؟ لا يمكن التراجع.`,
        `Permanently delete tree ${treeId}? This cannot be undone.`,
      ),
    );
    if (confirmed) await deleteTree(treeId);
  };

  const muni = getMunicipality(campaign.municipalityId);
  const status = STATUS[campaign.status];
  const organizer =
    campaign.organizer?.trim() ||
    muni.adminName ||
    (lang === "ar" ? "ولاية سكيكدة" : "Skikda Wilaya");
  const codeUrl = qrDeepLink(campaign.id);
  const lat = campaign.lat;
  const lng = campaign.lng;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${formatCoordinate(lng - 0.006)}%2C${formatCoordinate(lat - 0.004)}%2C${formatCoordinate(lng + 0.006)}%2C${formatCoordinate(lat + 0.004)}&layer=mapnik&marker=${formatCoordinate(lat)}%2C${formatCoordinate(lng)}`;

  const needsWatering =
    campaign.status === "active" && watering.tone === "urgent";
  const effectiveStatus = needsWatering
    ? { ar: "بحاجة للسقي", en: "Needs Watering", tone: "red" as const }
    : status;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(campaign.id);
      notify(t("تم نسخ رمز الحملة.", "Campaign code copied."));
    } catch {
      notify(t("تعذّر النسخ.", "Could not copy."), "error");
    }
  };

  const resetPhotoForm = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setPhotoNote("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const pickPhoto = (file: File | null) => {
    setPhotoFile(file);
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  };

  const submitPhoto = async () => {
    if (!photoFile || savingPhoto) return;
    setSavingPhoto(true);
    try {
      const dataUrl = await compressImage(photoFile, 1000, 0.7);
      const note = photoNote.trim();
      addSitePhoto(
        campaign.id,
        dataUrl,
        note || "صورة ميدانية للموقع",
        note || "Field photo of the site",
      );
      setPhotoOpen(false);
      resetPhotoForm();
    } catch {
      notify(
        "تعذّر معالجة الصورة. جرّب صورة أخرى.",
        "Could not process the image. Try another one.",
        "error",
      );
    } finally {
      setSavingPhoto(false);
    }
  };

  const submitReport = () => {
    reportSiteIssue(
      campaign.id,
      reportNote.trim() ||
        t("طلب متابعة ورعاية للموقع", "Care and follow-up request for the site"),
    );
    setReportOpen(false);
    setReportNote("");
  };

  const metrics = [
    {
      label: t("الأشجار المسجّلة", "Registered trees"),
      value: formatNumber(siteTrees.length, lang),
      icon: TreePine,
    },
    {
      label: t("الأنواع المسجّلة", "Registered species"),
      value: formatNumber(species.length, lang),
      icon: Sprout,
    },
    {
      label: t("البلدية", "Municipality"),
      value: muni.code,
      icon: MapPin,
    },
    {
      label: t("المستهدف", "Target"),
      value: formatNumber(campaign.target, lang),
      icon: Users,
    },
  ];

  return (
    <>
      <Modal
        open
        onClose={closeModal}
        title={t("بطاقة موقع التشجير", "Planting site card")}
        subtitle={t(
          "كل موقع له رمز QR واحد يفتح بطاقته ومتابعة نموه.",
          "One QR code per site opens its card and growth record.",
        )}
        icon={<MapPin className="size-5" />}
        size="lg"
        footer={
          <div className="space-y-2.5">
            {canDeleteSite && confirmDelete && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-200 bg-red-50 p-3">
                <p className="flex items-start gap-1.5 text-[10px] font-semibold leading-snug text-red-700">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  {t(
                    "سيتم حذف الموقع وكل أشجاره وسجلاته نهائياً. لا يمكن التراجع.",
                    "This permanently deletes the site, its trees and logs. This cannot be undone.",
                  )}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    disabled={deleting}
                    className="rounded-full border border-red-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    {t("إلغاء", "Cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
                  >
                    <Trash2 className="size-3" />
                    {deleting
                      ? t("جارٍ الحذف…", "Deleting…")
                      : t("تأكيد الحذف", "Confirm delete")}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={copyCode}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 text-[10.5px] font-semibold text-forest transition hover:bg-mint-soft"
              >
                <Copy className="size-3.5" />
                <span dir="ltr">{campaign.id}</span>
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[10.5px] font-bold text-white transition hover:bg-brand-dark"
                >
                  <Share2 className="size-3.5" />
                  {t("مشاركة إعلان الحملة", "Share campaign card")}
                </button>
                {canManageSite && (
                  <>
                    <button
                      onClick={() =>
                        openModal({ type: "campaign", campaignId: campaign.id })
                      }
                      className="rounded-full border border-line bg-white px-3.5 py-2 text-[10.5px] font-semibold text-forest transition hover:bg-mint-soft"
                    >
                      {t("تعديل الحملة", "Edit campaign")}
                    </button>
                    <button
                      onClick={() =>
                        openModal({ type: "print", campaignId: campaign.id })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-[10.5px] font-semibold text-forest transition hover:bg-mint-soft"
                    >
                      <Printer className="size-3.5" />
                      {t("طباعة رمز QR", "Print QR code")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      disabled={deleting}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-2 text-[10.5px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                    >
                      <Trash2 className="size-3.5" />
                      {t("حذف الحملة", "Delete campaign")}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="relative overflow-hidden rounded-[22px] bg-forest p-5 text-white">
            <div className="hero-pattern pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-mint/65">
                  {t("موقع تشجير موثّق", "DOCUMENTED PLANTING SITE")}
                </p>
                <h3 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
                  {lang === "ar" ? campaign.nameAr : campaign.nameEn}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[9.5px] font-bold text-mint ring-1 ring-white/20"
                    dir="ltr"
                  >
                    <QrCode className="size-3" />
                    {campaign.id}
                  </span>
                  <Badge tone={effectiveStatus.tone}>{lang === "ar" ? effectiveStatus.ar : effectiveStatus.en}</Badge>
                </div>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-white/65">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3" />
                    {lang === "ar" ? muni.nameAr : muni.nameEn}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3" />
                    {formatDate(campaign.date, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3" />
                    {organizer}
                  </span>
                </p>
                <SpeciesBadges campaign={campaign} className="mt-2.5" />
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="rounded-xl bg-white p-2">
                  <QRCodeSVG
                    value={codeUrl}
                    size={104}
                    marginSize={2}
                    bgColor="#ffffff"
                    fgColor="#123B2A"
                    level="M"
                  />
                </div>
                <span className="text-[8.5px] font-semibold text-mint/70">
                  {t("امسح لعرض البطاقة", "Scan to open")}
                </span>
              </div>
            </div>
          </div>

          {/* Hero total + quick metrics */}
          <div className="rounded-2xl border border-line/70 bg-gradient-to-l from-mint-soft/70 to-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-forest text-mint">
                  <TreePine className="size-6" />
                </span>
                <div>
                  <p className="font-display text-3xl font-extrabold leading-none text-forest">
                    {formatNumber(siteTrees.length || campaign.planted || campaign.target, lang)}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-charcoal/50">
                    {t("إجمالي الأشجار المزروعة", "Total trees planted")}
                  </p>
                </div>
              </div>
              <div className="text-end">
                <p className="font-display text-lg font-extrabold text-brand">
                  {formatNumber(species.length, lang)}
                </p>
                <p className="text-[9px] text-charcoal/45">
                  {t("أنواع الأشجار", "tree species")}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-line/70 bg-white p-3 text-center"
                >
                  <Icon className="mx-auto size-4 text-brand" />
                  <p className="mt-1 font-display text-base font-extrabold text-forest">
                    {metric.value}
                  </p>
                  <p className="text-[8.5px] text-charcoal/45">{metric.label}</p>
                </div>
              );
            })}
          </div>

          {/* Location + map */}
          <div className="overflow-hidden rounded-2xl border border-line/70 bg-white">
            <div className="p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
                <MapPin className="size-3.5 text-brand" />
                {t("الموقع والبلدية", "Location & municipality")}
              </p>
              <p className="mt-2 text-[10px] leading-relaxed text-charcoal/60">
                {t(
                  `نقطة تشجير موثّقة في بلدية ${muni.nameAr} بولاية سكيكدة — الموقع مثبَّت على الخريطة أدناه.`,
                  `A documented planting pin in ${muni.nameEn} municipality, Skikda Wilaya — pinned on the map below.`,
                )}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 font-mono text-[9.5px] font-bold text-charcoal/70"
                  dir="ltr"
                >
                  <Navigation className="size-3 text-brand" />
                  {formatCoordinate(lat)}, {formatCoordinate(lng)}
                </span>
                <span className="rounded-full bg-mint-soft px-2.5 py-1 text-[9.5px] font-bold text-brand">
                  {t("الجهة المنظمة", "Organizer")}: {organizer}
                </span>
              </div>
            </div>
            <div className="relative h-44 w-full border-y border-line/60 bg-sand/40">
              <iframe
                title={t("خريطة موقع الحملة", "Campaign site map")}
                src={mapSrc}
                loading="lazy"
                className="h-full w-full border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="p-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-brand-dark"
              >
                <Navigation className="size-4" />
                {t("التوجيه عبر خرائط جوجل", "Open in Google Maps")}
                <ExternalLink className="size-3 opacity-70" />
              </a>
              <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-mint-soft/60 p-2.5 text-[9px] leading-snug text-brand-dark/70">
                <Info className="mt-0.5 size-3 shrink-0" />
                {t(
                  "يُحدَّد الموقع بنقطة واحدة على الخريطة بدل رسم حدود.",
                  "The site is marked with a single pin instead of a drawn boundary.",
                )}
              </p>
            </div>
          </div>

          {/* Species breakdown */}
          <div className="rounded-2xl border border-line/70 bg-white p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
              <Sprout className="size-3.5 text-brand" />
              {t("توزيع الأنواع بعددها الدقيق", "Exact species breakdown")}
            </p>
            {species.length === 0 ? (
              <p className="mt-3 text-[10px] text-charcoal/45">
                {t(
                  "لا توجد أشجار مسجّلة داخل الحملة بعد.",
                  "No trees registered in this campaign yet.",
                )}
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {species.map((sp) => (
                  <div key={`${sp.ar}|${sp.en}`}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[10px]">
                      <span className="flex items-center gap-1 font-semibold text-forest">
                        <Leaf className="size-3 text-brand" />
                        {lang === "ar" ? sp.ar : sp.en}
                      </span>
                      <span className="shrink-0 rounded-full bg-cream px-2 py-0.5 font-mono text-[9px] font-bold text-brand">
                        {formatNumber(sp.count, lang)} {t("شجرة", "trees")}
                      </span>
                    </div>
                    <Progress
                      value={siteTrees.length ? (sp.count / siteTrees.length) * 100 : 0}
                      className="h-1"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Smart watering */}
          <SiteWateringCard
            campaign={campaign}
            siteTrees={siteTrees}
            interval={waterInterval}
            onIntervalChange={changeWaterInterval}
          />

          {/* Registered trees */}
          <div className="rounded-2xl border border-line/70 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
                <TreePine className="size-3.5 text-brand" />
                {t("أشجار الموقع المسجّلة", "Registered site trees")}
              </p>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-cream px-2 py-0.5 font-mono text-[9px] font-bold text-charcoal/50">
                  {formatNumber(siteTrees.length, lang)}
                </span>
                {canManageSite && (
                  <button
                    type="button"
                    onClick={() =>
                      openModal({ type: "tree-form", campaignId: campaign.id })
                    }
                    className="rounded-full border border-line bg-white px-2.5 py-1 text-[9px] font-semibold text-forest transition hover:bg-mint-soft"
                  >
                    + {t("تسجيل شجرة", "Add tree")}
                  </button>
                )}
              </div>
            </div>
            {siteTrees.length === 0 ? (
              <p className="mt-3 text-[10px] text-charcoal/45">
                {t(
                  "لا توجد أشجار مسجّلة في هذا الموقع بعد.",
                  "No trees registered on this site yet.",
                )}
              </p>
            ) : (
              <div className="mt-2 max-h-72 divide-y divide-line/60 overflow-y-auto pe-1">
                {siteTrees.map((tree) => (
                  <div key={tree.id} className="flex items-center gap-1.5 py-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        openModal({ type: "passport", treeId: tree.id })
                      }
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-start transition hover:bg-cream/70"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-mint-soft text-brand">
                        <TreePine className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[10px] font-bold text-forest">
                          {tree.id}
                        </span>
                        <span className="block truncate text-[8.5px] text-charcoal/40">
                          {lang === "ar" ? tree.speciesAr : tree.speciesEn} · R
                          {tree.row}/C{tree.col}
                        </span>
                      </span>
                      {tree.lastWatered === todayISO() && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-mint-soft px-1.5 py-0.5 text-[8px] font-bold text-brand">
                          <Droplets className="size-2.5" />
                          {t("اليوم", "today")}
                        </span>
                      )}
                    </button>
                    {canManageSite && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTree(tree.id)}
                        aria-label={t("حذف الشجرة", "Delete Tree")}
                        title={t("حذف الشجرة", "Delete Tree")}
                        className="grid size-7 shrink-0 place-items-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions / RBAC */}
          <div className="rounded-2xl border border-line/70 bg-white p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
              <CheckCircle2 className="size-3.5 text-brand" />
              {t("إجراءات ميدانية سريعة", "Quick field actions")}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPhotoOpen(true)}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-cream/50 p-3 text-start transition hover:border-brand/35 hover:bg-white"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint-soft text-brand">
                  <Camera className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10.5px] font-bold text-forest">
                    {t("توثيق بصورة جديدة", "Add Photo Update")}
                  </span>
                  <span className="block text-[8.5px] text-charcoal/45">
                    {t("ارفع صورة ميدانية مع ملاحظة", "Upload a field photo with a note")}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-cream/50 p-3 text-start transition hover:border-[#E6B27E] hover:bg-white"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#FDEEE2] text-[#B45A12]">
                  <AlertTriangle className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10.5px] font-bold text-forest">
                    {t("إرسال تنبيه أو بلاغ رعاية", "Report Care or Watering Need")}
                  </span>
                  <span className="block text-[8.5px] text-charcoal/45">
                    {t("نبّه الفريق لحاجة الموقع", "Flag a site care need")}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-cream/50 p-3 text-start transition hover:border-brand/35 hover:bg-white"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest text-mint">
                  <Share2 className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10.5px] font-bold text-forest">
                    {t("مشاركة إعلان الحملة", "Share Campaign Card")}
                  </span>
                  <span className="block text-[8.5px] text-charcoal/45">
                    {t("بطاقة 1080×1080 جاهزة للنشر", "1080×1080 poster ready to post")}
                  </span>
                </span>
              </button>
              {canManageSite && (
                <button
                  type="button"
                  onClick={() =>
                    openModal({ type: "campaign", campaignId: campaign.id })
                  }
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-cream/50 p-3 text-start transition hover:border-brand/35 hover:bg-white"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sand text-forest">
                    <Edit3 className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10.5px] font-bold text-forest">
                      {t("تعديل الحملة", "Edit Campaign")}
                    </span>
                    <span className="block text-[8.5px] text-charcoal/45">
                      {t("متاح لأدمن البلدية والولاية", "Admins only")}
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Care timeline */}
          <SiteCareTimeline campaign={campaign} siteTrees={siteTrees} />

          <div className="flex items-center justify-between gap-2 rounded-2xl bg-forest/5 px-3 py-2.5 text-[9.5px] text-charcoal/50">
            <span className="flex items-center gap-1.5">
              <QrCode className="size-3.5 text-brand" />
              {t(
                "امسح رمز الموقع أو أدخل رمزه لعرض هذه البطاقة في أي وقت.",
                "Scan the site code or enter it any time to open this card.",
              )}
            </span>
          </div>
        </div>
      </Modal>

      {/* Photo update overlay */}
      {photoOpen && (
        <Modal
          open
          onClose={() => {
            setPhotoOpen(false);
            resetPhotoForm();
          }}
          title={t("توثيق بصورة جديدة", "Add photo update")}
          subtitle={t(
            "أضف صورة ميدانية حديثة مع ملاحظة قصيرة.",
            "Add a recent field photo with a short note.",
          )}
          icon={<Camera className="size-5" />}
          size="sm"
        >
          <div className="space-y-3">
            {photoPreview ? (
              <div className="relative overflow-hidden rounded-2xl border border-line bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt={t("معاينة الصورة", "Photo preview")}
                  className="max-h-60 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => pickPhoto(null)}
                  className="absolute end-2 top-2 grid size-7 place-items-center rounded-full bg-white/90 text-charcoal/60 shadow-sm transition hover:text-red-600"
                  aria-label={t("إزالة الصورة", "Remove photo")}
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-cream/40 p-6 text-center transition hover:border-brand/40 hover:bg-white"
              >
                <ImagePlus className="size-7 text-brand/70" />
                <span className="text-[11px] font-bold text-forest">
                  {t("اختر صورة أو التقطها الآن", "Choose or take a photo")}
                </span>
                <span className="text-[9px] text-charcoal/40">
                  {t("JPG أو PNG — تُضغط تلقائياً", "JPG or PNG — compressed automatically")}
                </span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => pickPhoto(event.target.files?.[0] ?? null)}
            />
            {photoPreview && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-[9.5px] font-semibold text-brand underline-offset-2 hover:underline"
              >
                {t("تغيير الصورة", "Change photo")}
              </button>
            )}
            <textarea
              value={photoNote}
              onChange={(event) => setPhotoNote(event.target.value)}
              rows={3}
              placeholder={t(
                "ملاحظة قصيرة عن الصورة…",
                "A short note about the photo…",
              )}
              className="w-full resize-none rounded-xl border border-line bg-cream/40 px-3 py-2 text-[11px] text-forest outline-none placeholder:text-charcoal/35 focus:border-brand"
            />
            <button
              type="button"
              onClick={submitPhoto}
              disabled={!photoFile || savingPhoto}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-brand-dark disabled:opacity-50"
            >
              {savingPhoto ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
              {savingPhoto
                ? t("جارٍ الحفظ…", "Saving…")
                : t("إضافة إلى سجل الرعاية", "Add to care timeline")}
            </button>
          </div>
        </Modal>
      )}

      {/* Care report overlay */}
      {reportOpen && (
        <Modal
          open
          onClose={() => {
            setReportOpen(false);
            setReportNote("");
          }}
          title={t("بلاغ رعاية أو حاجة للسقي", "Care or watering report")}
          subtitle={t(
            "سيصل تنبيهك إلى فريق الرعاية في الولاية.",
            "Your alert reaches the wilaya care team.",
          )}
          icon={<AlertTriangle className="size-5" />}
          size="sm"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {REPORT_CHIPS.map((chip) => {
                const label = lang === "ar" ? chip.ar : chip.en;
                const active = reportNote.includes(label);
                return (
                  <button
                    key={chip.en}
                    type="button"
                    onClick={() =>
                      setReportNote((prev) =>
                        prev.includes(label)
                          ? prev
                              .replace(label, "")
                              .replace(/^[،,]\s*/, "")
                              .trim()
                          : `${prev.trim()}${prev.trim() ? "، " : ""}${label}`,
                      )
                    }
                    className={`rounded-full border px-2.5 py-1 text-[9.5px] font-semibold transition ${
                      active
                        ? "border-[#E6B27E] bg-[#FDEEE2] text-[#B45A12]"
                        : "border-line bg-white text-charcoal/60 hover:bg-cream"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <textarea
              value={reportNote}
              onChange={(event) => setReportNote(event.target.value)}
              rows={4}
              placeholder={t(
                "اشرح الحالة: ما المشكلة؟ ومتى لاحظتها؟",
                "Describe the situation: what is wrong, and when did you notice it?",
              )}
              className="w-full resize-none rounded-xl border border-line bg-cream/40 px-3 py-2 text-[11px] text-forest outline-none placeholder:text-charcoal/35 focus:border-brand"
            />
            <button
              type="button"
              onClick={submitReport}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B45A12] px-4 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-[#9C4C0E]"
            >
              <AlertTriangle className="size-4" />
              {t("إرسال البلاغ", "Send report")}
            </button>
          </div>
        </Modal>
      )}

      {/* Social poster overlay */}
      {shareOpen && (
        <SiteShareCard
          campaign={campaign}
          siteTrees={siteTrees}
          onClose={() => setShareOpen(false)}
        />
      )}
    </>
  );
}
