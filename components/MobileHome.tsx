"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Camera,
  Leaf,
  MapPin,
  Plus,
  QrCode,
  Trees,
  Users,
} from "lucide-react";
import { isPrivilegedRole } from "@/lib/data";
import { useApp } from "@/lib/store";
import Header from "./Header";

const MAP_PINS = [
  { top: "28%", left: "24%" },
  { top: "42%", left: "58%" },
  { top: "34%", left: "76%" },
  { top: "66%", left: "38%" },
  { top: "72%", left: "68%" },
] as const;

export default function MobileHome() {
  const router = useRouter();
  const {
    stats,
    user,
    openModal,
    lang,
    t,
  } = useApp();

  // Add-campaign is strictly admin-only: Super Admin (or legacy state admin)
  // and Municipality Admin. Volunteers and guests never see the CTA.
  const canAddCampaign = isPrivilegedRole(user?.role);

  const successRate = stats.survivalRate || 100;
  const volunteerCount = stats.volunteers || 32;
  const treeCount = stats.totalTrees || 64;

  const isRtl = lang === "ar";

  const openCampaignCard = () => {
    if (canAddCampaign) {
      openModal({ type: "campaign" });
      return;
    }
    router.push("/map");
  };

  const heroSubtitle = t(
    "معاً .. لبيئة خضراء ومستقبل أفضل .",
    "Together for a greener environment and a better future.",
  );

  const metrics = [
    {
      value: `${successRate}%`,
      label: t("معدل النجاح", "Success rate"),
      icon: Leaf,
    },
    {
      value: `${volunteerCount}+`,
      label: t("متطوع نشط", "Active volunteers"),
      icon: Users,
    },
    {
      value: `${treeCount}`,
      label: t("شجرة مسجلة", "Registered trees"),
      icon: Trees,
    },
  ];

  return (
    <div className="space-y-5 md:flex md:h-full md:min-h-0 md:w-full md:flex-col md:justify-between md:space-y-0">
      {/* The shell supplies the desktop navbar; mobile keeps this compact header. */}
      <div className="md:hidden">
        <Header />
      </div>

      {/* Compact mobile hero — kept exactly as the mobile-first experience. */}
      <div className="md:hidden">
        <section className="relative overflow-hidden rounded-3xl bg-emerald-950 p-5 text-white shadow-xl">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover"
            style={{
              backgroundImage: 'url("/images/hero-seedling.jpg")',
              backgroundPosition: "22% center",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-emerald-900/80 to-emerald-800/40"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(252,211,77,0.10),transparent_45%)]"
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold text-emerald-50 ring-1 ring-white/15">
                <MapPin className="size-3.5 text-amber-300" />
                {t("ولاية سكيكدة - 38 بلدية", "Skikda Wilaya — 38 municipalities")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold text-emerald-50 ring-1 ring-white/15">
                <Calendar className="size-3.5 text-amber-300" />
                {t("برنامج التشجير 2026", "Planting Program 2026")}
              </span>
            </div>

            <h1 className="mt-5 text-[26px] font-extrabold leading-[1.35] tracking-tight drop-shadow-sm sm:text-[32px]">
              {t("ندير حملات التشجير،", "We run afforestation campaigns,")}{" "}
              <span className="relative inline-block text-amber-400">
                {t("ونوثّق مواقعها حتى تنمو", "and document their sites so they grow")}
                <svg
                  viewBox="0 0 240 10"
                  preserveAspectRatio="none"
                  aria-hidden
                  className="absolute -bottom-1.5 start-0 h-2.5 w-full text-amber-400/70"
                >
                  <path
                    d="M2 7 C 60 1, 150 1, 238 6"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[12px] leading-relaxed text-emerald-50/85 drop-shadow-sm">
              {t(
                "منصة رقمية موحدة لإدارة حملات التشجير والحفاظ على البيئة في ولاية سكيكدة.",
                "A unified digital platform to manage planting campaigns and protect the environment in Skikda Wilaya.",
              )}
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/scan"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[13px] font-extrabold text-emerald-950 shadow-lg transition hover:bg-emerald-50 active:scale-[0.99]"
              >
                <Camera className="size-4.5" />
                {t("امسح رمز الموقع", "Scan site code")}
              </Link>
              {canAddCampaign && (
                <Link
                  href="/campaigns/new"
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-950/40 px-5 py-3 text-[12.5px] font-bold text-white transition hover:bg-emerald-950/60 active:scale-[0.99]"
                >
                  <Plus className="size-4.5" />
                  {t("إضافة حملة تشجير", "Add a planting campaign")}
                </Link>
              )}
            </div>

            <div className="mt-6 grid grid-cols-3 border-t border-white/20 pt-4">
              <div className="flex flex-col items-center gap-1 px-1 text-center">
                <span className="flex items-center gap-1.5 text-lg font-extrabold leading-none text-white">
                  <Leaf className="size-4 text-amber-300" />
                  {successRate}%
                </span>
                <span className="mt-1 text-[9.5px] font-medium text-emerald-50/70">
                  {t("معدل النجاح", "Success rate")}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 border-x border-white/20 px-1 text-center">
                <span className="flex items-center gap-1.5 text-lg font-extrabold leading-none text-white">
                  <Users className="size-4 text-amber-300" />+{volunteerCount}
                </span>
                <span className="mt-1 text-[9.5px] font-medium text-emerald-50/70">
                  {t("متطوع نشط", "Active volunteers")}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 px-1 text-center">
                <span className="flex items-center gap-1.5 text-lg font-extrabold leading-none text-white">
                  <Trees className="size-4 text-amber-300" />
                  {treeCount}
                </span>
                <span className="mt-1 text-[9.5px] font-medium text-emerald-50/70">
                  {t("شجرة مسجلة", "Registered trees")}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Full-bleed coastal panorama hero — desktop only, matching the mockup. */}
      <section className="relative hidden w-full overflow-hidden bg-[#f7fbf4] md:flex md:min-h-0 md:flex-1 md:items-center">
        <Image
          src="/images/hero-seedling.jpg"
          alt={t(
            "سواحل ولاية سكيكدة وجبالها المكسوة بالصنوبر",
            "Skikda's coastline and pine-covered mountains",
          )}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Soft misty white/sky wash on the content side (right in AR, left in EN). */}
        <div
          aria-hidden
          className={
            isRtl
              ? "absolute inset-0 bg-gradient-to-l from-[#f7fbf4] via-[#f7fbf4]/85 to-transparent"
              : "absolute inset-0 bg-gradient-to-r from-[#f7fbf4] via-[#f7fbf4]/85 to-transparent"
          }
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#f7fbf4]/40 via-transparent to-[#f7fbf4]/20"
        />

        {/* Subtle pine/leaf foliage framing both edges. */}
        <svg
          aria-hidden
          viewBox="0 0 220 600"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -left-12 inset-y-0 h-full w-56 text-[#165127]/10"
        >
          <path d="M-10 540C30 470 38 380 22 290C80 345 90 435 60 540Z" fill="currentColor" />
          <path d="M22 380C75 325 142 302 205 318C152 370 88 396 22 380Z" fill="currentColor" />
          <path d="M10 225C50 168 102 136 162 132C130 190 75 228 10 225Z" fill="currentColor" />
          <path d="M-6 105C30 62 73 38 120 36C97 82 52 112-6 105Z" fill="currentColor" />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 260 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -right-6 bottom-0 h-32 w-56 text-[#2e7d32]/10 lg:h-40 lg:w-72"
        >
          <path d="M270 190C205 160 160 112 150 50C210 84 248 140 252 190Z" fill="currentColor" />
          <path d="M228 150C165 132 105 138 58 166C112 190 182 184 228 150Z" fill="currentColor" />
          <path d="M-10 190C45 148 106 132 170 138C132 174 64 192-10 190Z" fill="currentColor" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-start px-10">
          <div className="flex w-full max-w-xl flex-col gap-3 pb-8 text-start">
            <span className="inline-flex items-center gap-2 self-start text-[12px] font-extrabold text-[#165127]">
              <Leaf className="size-4 text-[#2e7d32]" strokeWidth={2.2} />
              {heroSubtitle}
            </span>

            <h1 className="text-3xl font-black leading-[1.18] tracking-tight text-[#165127] xl:text-[42px]">
              <span className="block">{t("ندير حملات التشجير،", "We run afforestation campaigns,")}</span>
              <span className="block">
                {t("ونوثق مواقعها حتى تنمو", "and document their sites so they grow")}
              </span>
            </h1>

            <p className="max-w-lg text-sm font-medium leading-relaxed text-slate-700 xl:text-base">
              {t(
                "منصة رقمية موحدة لإدارة حملات التشجير والحفاظ على البيئة في ولاية سكيكدة",
                "A unified digital platform to manage planting campaigns and protect the environment in Skikda Wilaya.",
              )}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {canAddCampaign && (
                <Link
                  href="/campaigns/new"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#165127] px-7 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#113f1e]"
                >
                  <Plus className="size-4" strokeWidth={2.6} />
                  {t("إضافة حملة", "Add campaign")}
                </Link>
              )}
              <Link
                href="/scan"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-slate-50"
              >
                <QrCode className="size-4" strokeWidth={2.2} />
                {t("امسح QR", "Scan QR")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Floating live metrics overlapping the hero's bottom edge. */}
      <div className="relative z-20 -mt-8 mx-auto hidden w-full max-w-6xl grid-cols-3 gap-6 px-8 md:grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="flex items-center justify-between rounded-[24px] bg-white px-6 py-3 shadow-lg"
            >
              <div className="flex items-center gap-3">
                <span className="h-9 w-1 shrink-0 rounded-full bg-[#165127]" />
                <div>
                  <p className="text-2xl font-black leading-none text-slate-900 xl:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {metric.label}
                  </p>
                </div>
              </div>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#e8f5e9] text-[#2e7d32]">
                <Icon className="size-6" strokeWidth={2} />
              </span>
            </div>
          );
        })}
      </div>

      {/* Desktop action card + Skikda satellite map preview. */}
      <div className="mx-auto mb-4 mt-4 hidden w-full max-w-7xl grid-cols-2 gap-6 px-8 md:grid md:h-44 xl:h-48">
        {/* Right card (first in RTL): botanical seedling feature. */}
        <button
          type="button"
          onClick={openCampaignCard}
          className="group relative flex items-center justify-between overflow-hidden rounded-[26px] bg-gradient-to-l from-[#eef5e8] via-white to-[#f4f8f0] px-7 py-4 text-start shadow-md transition hover:shadow-lg"
        >
          <div className="relative z-10 min-w-0 flex-1 pe-4">
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#e3f0d8] text-[#2e7d32]">
              <Leaf className="size-4" strokeWidth={2.2} />
            </span>
            <h2 className="mt-1.5 text-lg font-black leading-snug text-[#165127] xl:text-xl">
              {t("أضف حملة تشجير جديدة", "Start a new planting campaign")}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 xl:text-sm">
              {t("معاً نزرع الأمل في سكيكدة", "Together we plant hope in Skikda")}
            </p>
          </div>
          <Image
            src="/images/seedling-card.png"
            alt={t(
              "شتلة خضراء تنمو من تربة داكنة",
              "A green seedling sprouting from dark soil",
            )}
            width={240}
            height={240}
            className="h-24 w-24 shrink-0 object-contain mix-blend-multiply transition duration-500 group-hover:scale-105 xl:h-28 xl:w-28"
          />
        </button>

        {/* Left card (second in RTL): Skikda satellite map preview. */}
        <Link
          href="/map"
          className="group relative h-full overflow-hidden rounded-[26px] shadow-md"
          aria-label={t(
            "عرض خريطة ولاية سكيكدة",
            "View the Skikda Wilaya map",
          )}
        >
          <Image
            src="/images/skikda-map-preview.png"
            alt={t(
              "صورة جوية لولاية سكيكدة وسواحلها وغاباتها",
              "Aerial view of Skikda Wilaya, its coast and forests",
            )}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <path
              d="M61 8 C78 10 88 22 85 37 C82 50 89 58 78 69 C69 78 57 86 44 84 C32 82 27 70 21 59 C15 48 18 36 28 27 C39 17 49 7 61 8 Z"
              fill="none"
              stroke="white"
              strokeOpacity="0.92"
              strokeWidth="1.4"
            />
          </svg>

          {MAP_PINS.map((pin, index) => (
            <span
              key={index}
              className="absolute z-10 -translate-x-1/2 -translate-y-full"
              style={{ top: pin.top, left: pin.left }}
            >
              <span className="relative block size-7 rotate-45 rounded-[50%_50%_50%_4px] bg-[#2e7d32] shadow-[0_8px_20px_rgba(0,0,0,0.45)] ring-2 ring-white xl:size-8">
                <Trees
                  className="absolute left-1/2 top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-white xl:size-4"
                  strokeWidth={2.4}
                />
              </span>
            </span>
          ))}

          <span className="absolute start-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#165127] px-3.5 py-2 text-[11px] font-bold text-white shadow-md">
            <MapPin className="size-3.5" strokeWidth={2.2} />
            {t("ولاية سكيكدة", "Skikda Wilaya")}
          </span>

          <span className="absolute bottom-3 end-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#165127] px-4 py-2 text-[11px] font-bold text-white shadow-md transition group-hover:bg-emerald-900">
            {t("عرض الخريطة ←", "View map →")}
          </span>
        </Link>
      </div>
    </div>
  );
}
