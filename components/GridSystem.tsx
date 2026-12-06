"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Crosshair,
  Grid3X3,
  Info,
  LayoutGrid,
  MapPin,
  Plus,
  QrCode,
  Ruler,
  Rows3,
  Sparkles,
  Sprout,
  Trash2,
  TreePine,
  Users,
} from "lucide-react";
import { useApp } from "@/lib/store";
import {
  getMunicipality,
  municipalityById,
  municipalities,
} from "@/lib/municipalities";
import { SPECIES } from "@/lib/data";
import { cn, formatDate, todayISO } from "@/lib/utils";
import {
  coordinateWarning,
  formatCoordinate,
  getCurrentCoordinates,
  parseCoordinate,
  parseCoordinatePair,
} from "@/lib/geo";
import { Badge, Modal, Progress } from "./ui";

const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center bg-mint-soft/60 text-[10px] font-semibold text-brand/70">
      …
    </div>
  ),
});

const STEPS = [
  { ar: "معلومات الحملة", en: "Campaign details" },
  { ar: "التخطيط الهندسي", en: "Layout design" },
  { ar: "المراجعة والإنشاء", en: "Review & create" },
];

type SpeciesRow = {
  id: number;
  speciesAr: string;
  speciesEn: string;
  custom: boolean;
  count: number;
};

let speciesRowSeq = 0;

const makeSpeciesRow = (init?: Partial<SpeciesRow>): SpeciesRow => ({
  id: ++speciesRowSeq,
  speciesAr: SPECIES[0].ar,
  speciesEn: SPECIES[0].en,
  custom: false,
  count: 25,
  ...init,
});

export default function GridSystem({ campaignId }: { campaignId?: string }) {
  const {
    t,
    lang,
    user,
    campaigns,
    createCampaign,
    updateCampaign,
    closeModal,
    openModal,
    activeMunicipality,
  } = useApp();

  const editingCampaign = campaigns.find((c) => c.id === campaignId);
  const isEdit = !!editingCampaign;

  const defaultMuni =
    user?.role === "municipality_admin" && user.municipalityId
      ? user.municipalityId
      : activeMunicipality ?? "skikda";
  const initialMuni = getMunicipality(defaultMuni);

  const [step, setStep] = useState(0);
  const [nameAr, setNameAr] = useState(
    editingCampaign?.nameAr ?? `حملة ${initialMuni.nameAr} الخضراء`,
  );
  const [nameEn, setNameEn] = useState(
    editingCampaign?.nameEn ?? `Green ${initialMuni.nameEn} Campaign`,
  );
  const [municipalityId, setMunicipalityId] = useState(
    editingCampaign?.municipalityId ?? defaultMuni,
  );
  const [date, setDate] = useState(editingCampaign?.date ?? todayISO());
  const [organizer, setOrganizer] = useState(
    editingCampaign?.organizer?.trim() ||
      (user ? `${user.firstName} ${user.lastName}`.trim() : ""),
  );
  const [speciesList, setSpeciesList] = useState<SpeciesRow[]>(() => {
    if (editingCampaign?.speciesList?.length) {
      return editingCampaign.speciesList.map((row) =>
        makeSpeciesRow({
          speciesAr: row.speciesAr,
          speciesEn: row.speciesEn,
          count: Math.max(1, row.count),
          custom: !SPECIES.some((sp) => sp.ar === row.speciesAr),
        }),
      );
    }
    if (editingCampaign) {
      return [
        makeSpeciesRow({
          speciesAr: editingCampaign.speciesAr,
          speciesEn: editingCampaign.speciesEn,
          count: Math.max(1, editingCampaign.target),
          custom: !SPECIES.some((sp) => sp.ar === editingCampaign.speciesAr),
        }),
      ];
    }
    return [
      makeSpeciesRow({ count: 30 }),
      makeSpeciesRow({
        speciesAr: SPECIES[1].ar,
        speciesEn: SPECIES[1].en,
        count: 20,
      }),
    ];
  });
  const [layout, setLayout] = useState<"grid" | "rows">(
    editingCampaign?.layout ?? "grid",
  );
  const [spacing, setSpacing] = useState(editingCampaign?.spacing ?? 4);
  const [error, setError] = useState("");
  const [gpsBusy, setGpsBusy] = useState(false);

  const muni = municipalityById(municipalityId) ?? initialMuni;
  const [lat, setLat] = useState(String(editingCampaign?.lat ?? muni.lat));
  const [lng, setLng] = useState(String(editingCampaign?.lng ?? muni.lng));
  const parsedCoords = parseCoordinatePair(lat, lng);
  const coordsWarning = parsedCoords
    ? coordinateWarning(parsedCoords.lat, parsedCoords.lng)
    : null;
  const steps = isEdit ? [STEPS[0], STEPS[2]] : STEPS;
  const finalStep = steps.length - 1;
  const count = speciesList.reduce(
    (sum, row) => sum + Math.max(0, Math.round(Number(row.count) || 0)),
    0,
  );
  const cols = layout === "grid" ? Math.max(1, Math.ceil(Math.sqrt(count))) : Math.max(1, Math.min(12, count));
  const rows = Math.ceil(count / cols);

  const restricted = !user || user.role === "volunteer";
  const muniLocked = user?.role === "municipality_admin";

  const updateSpeciesRow = (id: number, patch: Partial<SpeciesRow>) => {
    setSpeciesList((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  };

  const addSpeciesRow = () => {
    setSpeciesList((prev) => [...prev, makeSpeciesRow({ count: 10 })]);
  };

  const removeSpeciesRow = (id: number) => {
    setSpeciesList((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev,
    );
  };

  const chooseMuni = (id: string) => {
    setMunicipalityId(id);
    const next = municipalityById(id);
    if (next) {
      if (nameAr.startsWith("حملة ")) setNameAr(`حملة ${next.nameAr} الخضراء`);
      if (nameEn.startsWith("Green ")) setNameEn(`Green ${next.nameEn} Campaign`);
      setLat(String(next.lat));
      setLng(String(next.lng));
    }
  };

  /** Write the exact numbers reported by the map pin (no rounding). */
  const pickPin = (nextLat: number, nextLng: number) => {
    setLat(String(nextLat));
    setLng(String(nextLng));
  };

  const useCurrentGps = () => {
    setError("");
    setGpsBusy(true);
    getCurrentCoordinates()
      .then((coords) => {
        setLat(String(coords.lat));
        setLng(String(coords.lng));
      })
      .catch(() =>
        setError(
          t(
            "تعذّر قراءة موقعك الحالي. تحقق من إذن الموقع في المتصفح ثم أعد المحاولة، أو أدخل الإحداثيات يدوياً.",
            "Could not read your current location. Check the browser location permission and try again, or enter the coordinates manually.",
          ),
        ),
      )
      .finally(() => setGpsBusy(false));
  };

  const swapCoordinates = () => {
    setLat(lng);
    setLng(lat);
  };

  const next = () => {
    setError("");
    if (step === 0) {
      if (!nameAr.trim()) {
        setError(t("يرجى إدخال اسم الحملة.", "Enter a campaign name."));
        return;
      }
      if (
        speciesList.length === 0 ||
        speciesList.some((row) => !row.speciesAr.trim() || row.count < 1)
      ) {
        setError(
          t(
            "أضف نوعاً واحداً على الأقل وحدّد كمية صحيحة لكل نوع.",
            "Add at least one species and set a valid quantity for each row.",
          ),
        );
        return;
      }
      if (count < 1 || count > 300) {
        setError(
          t(
            "إجمالي الأشجار يجب أن يكون بين 1 و300.",
            "The total number of trees must be between 1 and 300.",
          ),
        );
        return;
      }
      if (!date) {
        setError(t("يرجى اختيار تاريخ الحملة.", "Choose a campaign date."));
        return;
      }
      const coords = parseCoordinatePair(lat, lng);
      if (!coords) {
        setError(
          t(
            "يرجى إدخال إحداثيات جغرافية صحيحة لموقع الحملة (خط عرض بين -90 و90، وخط طول بين -180 و180).",
            "Enter valid geo-coordinates for the campaign site (latitude between -90 and 90, longitude between -180 and 180).",
          ),
        );
        return;
      }
    }
    if (step === 1 && !isEdit && (count < 1 || count > 300)) {
      setError(
        t(
          "إجمالي الأشجار يجب أن يكون بين 1 و300.",
          "The total number of trees must be between 1 and 300.",
        ),
      );
      return;
    }
    setStep((s) => Math.min(finalStep, s + 1));
  };

  const create = () => {
    if (restricted) {
      closeModal();
      openModal({ type: "auth", mode: "login" });
      return;
    }
    const speciesPayload = speciesList
      .map((row) => ({
        speciesAr: row.speciesAr.trim(),
        speciesEn: row.speciesEn.trim() || row.speciesAr.trim(),
        count: Math.max(1, Math.round(Number(row.count) || 1)),
      }))
      .filter((row) => row.speciesAr.length > 0);

    const fields = {
      nameAr: nameAr.trim(),
      nameEn: nameEn.trim() || nameAr.trim(),
      municipalityId,
      date,
      speciesList: speciesPayload,
      lat: parseCoordinate(lat),
      lng: parseCoordinate(lng),
      organizer: organizer.trim(),
    };

    if (isEdit && editingCampaign) {
      const saved = updateCampaign(editingCampaign.id, {
        ...fields,
        target: count,
      });
      if (saved) {
        closeModal();
        openModal({ type: "site", campaignId: editingCampaign.id });
      }
      return;
    }

    const id = createCampaign({
      ...fields,
      layout,
      spacing,
    });
    if (id) {
      closeModal();
      openModal({ type: "print", campaignId: id });
    }
  };

  if (restricted) {
    return (
      <Modal
        open
        onClose={closeModal}
        title={t("إضافة حملة تشجير", "Add planting campaign")}
        icon={<TreePine className="size-5" />}
        size="sm"
      >
        <div className="py-4 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#FBF2DC] text-[#8A6516]">
            <Users className="size-6" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-forest">
            {t("هذه الصلاحية لأدمن البلدية", "This is a municipality admin action")}
          </p>
          <p className="mx-auto mt-1 max-w-xs text-[12px] leading-relaxed text-charcoal/50">
            {t(
              "سجّل الدخول بحساب أدمن بلدية أو أدمن ولاية لإنشاء موقع تشجير ولافته الميدانية.",
              "Sign in as a municipality or state admin to create a planting site and its field sign.",
            )}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => {
                closeModal();
                openModal({ type: "auth", mode: "login" });
              }}
              className="rounded-full bg-forest px-4 py-2 text-[11.5px] font-bold text-white"
            >
              {t("تسجيل الدخول", "Sign in")}
            </button>
            <button
              onClick={closeModal}
              className="rounded-full border border-line bg-white px-4 py-2 text-[11.5px] font-semibold text-forest"
            >
              {t("إلغاء", "Cancel")}
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      onClose={closeModal}
      title={
        isEdit
          ? t("تعديل موقع الحملة", "Edit campaign site")
          : t("إضافة حملة تشجير", "Add a planting campaign")
      }
      subtitle={t(
        "حدّد نقطة الموقع وبيانات الحملة وأنواع الأشجار — وسيُصدر رمز QR واحد لكل موقع.",
        "Set the site pin, campaign details and tree species — one QR code is issued per site.",
      )}
      icon={<TreePine className="size-5" />}
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] text-charcoal/40">
            <Info className="size-3.5 text-brand" />
            {t(
              "يتم حفظ مسودة الحملة محلياً حتى الإرسال.",
              "Campaign draft is kept locally until submitted.",
            )}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-forest transition hover:bg-mint-soft"
              >
                <ArrowRight className="size-3.5 ltr:rotate-180" />
                {t("السابق", "Back")}
              </button>
            ) : (
              <button
                onClick={closeModal}
                className="rounded-full border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-charcoal/55 transition hover:bg-sand"
              >
                {t("إلغاء", "Cancel")}
              </button>
            )}
            {step < finalStep ? (
              <button
                onClick={next}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-brand-dark"
              >
                {t("التالي", "Next")}
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </button>
            ) : (
              <button
                onClick={create}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-[11.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(22,134,91,0.9)] transition hover:bg-brand-dark"
              >
                <Sparkles className="size-3.5" />
                {isEdit
                  ? t("حفظ تعديلات الموقع", "Save site changes")
                  : t("إنشاء الحملة ولافتها", "Create campaign & sign")}
              </button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Stepper */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-line/70 bg-white p-1.5">
          {steps.map((s, i) => {
            const active = i === step;
            const done = i < step;
            return (
              <button
                key={s.ar}
                onClick={() => i <= step && setStep(i)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[10.5px] font-semibold transition",
                  active
                    ? "bg-forest text-white"
                    : done
                      ? "bg-mint-soft text-brand"
                      : "text-charcoal/35",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-[9px] font-bold",
                    active
                      ? "bg-mint text-forest"
                      : done
                        ? "bg-brand text-white"
                        : "bg-sand text-charcoal/35",
                  )}
                >
                  {done ? <Check className="size-3" /> : i + 1}
                </span>
                <span className="hidden sm:inline">{lang === "ar" ? s.ar : s.en}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-xl bg-[#FBE7E7] px-3 py-2 text-[11px] font-medium text-[#B03636]">
            {error}
          </div>
        )}

        {step === 0 && (
          <div className="space-y-4 animate-fade-up">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-charcoal/65">
                  {t("اسم الحملة (عربي)", "Campaign name (Arabic)")}
                </label>
                <input
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-[12px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  placeholder={t("حملة فلفلة الخضراء", "Green Filfila Campaign")}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-charcoal/65">
                  {t("اسم الحملة (إنجليزي)", "Campaign name (English)")}
                </label>
                <input
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  dir="ltr"
                  className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-start text-[12px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  placeholder="Green Filfila Campaign"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-charcoal/65">
                  <MapPin className="size-3.5 text-brand" />
                  {t("البلدية", "Municipality")}
                  {muniLocked && (
                    <span className="rounded-full bg-[#FBF2DC] px-1.5 py-0.5 text-[8px] font-bold text-[#8A6516]">
                      {t("بلديتك فقط", "your municipality")}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <select
                    value={municipalityId}
                    onChange={(e) => chooseMuni(e.target.value)}
                    disabled={muniLocked}
                    className="w-full appearance-none rounded-2xl border border-line bg-white px-3.5 py-2.5 pe-9 text-[12px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-cream disabled:text-charcoal/50"
                  >
                    {municipalities.map((m) => (
                      <option key={m.id} value={m.id}>
                        {lang === "ar" ? m.nameAr : m.nameEn} — {m.code}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-charcoal/35" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-charcoal/65">
                  <CalendarDays className="size-3.5 text-brand" />
                  {t("تاريخ الحملة", "Campaign date")}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-[12px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-charcoal/65">
                <MapPin className="size-3.5 text-brand" />
                {t("الإحداثيات الجغرافية للموقع", "Site geo-coordinates")}
                <Badge tone="mint" className="ms-1">
                  {t("إلزامي", "Required")}
                </Badge>
              </label>
              <div className="grid grid-cols-2 gap-2" dir="ltr">
                <div className="relative">
                  <span className="absolute start-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-charcoal/35">
                    LAT
                  </span>
                  <input
                    type="number"
                    step="any"
                    min={-90}
                    max={90}
                    required
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="w-full rounded-xl border border-line bg-white py-2.5 pe-2.5 ps-11 text-start text-[12px] font-semibold text-forest outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                    placeholder="36.876000"
                  />
                </div>
                <div className="relative">
                  <span className="absolute start-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-charcoal/35">
                    LNG
                  </span>
                  <input
                    type="number"
                    step="any"
                    min={-180}
                    max={180}
                    required
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    className="w-full rounded-xl border border-line bg-white py-2.5 pe-2.5 ps-11 text-start text-[12px] font-semibold text-forest outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                    placeholder="6.906000"
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p
                  className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-forest"
                  dir="ltr"
                >
                  <MapPin className="size-3 text-brand" />
                  {lat.trim() || "—"}, {lng.trim() || "—"}
                </p>
                <button
                  type="button"
                  onClick={useCurrentGps}
                  disabled={gpsBusy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-mint-soft px-3 py-1.5 text-[10px] font-bold text-brand transition hover:bg-brand hover:text-white disabled:opacity-50"
                >
                  <Crosshair className={cn("size-3.5", gpsBusy && "animate-spin")} />
                  {gpsBusy
                    ? t("جارٍ تحديد الموقع…", "Locating…")
                    : t("استخدم موقعي الحالي", "Use current GPS")}
                </button>
              </div>

              {coordsWarning === "swapped" && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FBF2DC] px-3 py-2 text-[9.5px] font-medium text-[#8A6516]">
                  <span>
                    {t(
                      "يبدو أن خط العرض وخط الطول مبدّلان: لسكيكدة خط العرض ‎36.5–37.1 وخط الطول ‎6.3–7.4.",
                      "Latitude and longitude look swapped: Skikda latitude is ~36.5–37.1 and longitude ~6.3–7.4.",
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={swapCoordinates}
                    className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-[#8A6516] ring-1 ring-[#D9B96A]"
                  >
                    {t("تبديل", "Swap")}
                  </button>
                </div>
              )}
              {coordsWarning === "outside-skikda" && (
                <div className="mt-2 rounded-xl bg-[#FBF2DC] px-3 py-2 text-[9.5px] font-medium text-[#8A6516]">
                  {t(
                    "هذه الإحداثيات خارج نطاق ولاية سكيكدة — تحقق من الدبوس قبل الحفظ.",
                    "These coordinates fall outside Skikda Wilaya — double-check the pin before saving.",
                  )}
                </div>
              )}

              <div className="relative z-0 mt-2 h-52 overflow-hidden rounded-2xl border border-line/70 bg-mint-soft/40">
                <LocationPickerMap
                  lat={parsedCoords?.lat ?? null}
                  lng={parsedCoords?.lng ?? null}
                  onChange={pickPin}
                  center={[muni.lat, muni.lng]}
                />
              </div>
              <p className="mt-1.5 text-[8.5px] leading-snug text-charcoal/35">
                {t(
                  "انقر على الخريطة أو اسحب الدبوس لضبط الموقع بدقة — تُحفظ الإحداثيات كما تظهر تماماً.",
                  "Click the map or drag the pin to fine-tune the site — coordinates are saved exactly as shown.",
                )}
              </p>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-charcoal/65">
                <Users className="size-3.5 text-brand" />
                {t("الجهة المنظمة", "Organizer")}
              </label>
              <input
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-[12px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                placeholder={t(
                  "مثال: جمعية متطوعي سكيكدة",
                  "e.g. Skikda volunteers association",
                )}
              />
            </div>

            <div className="rounded-[22px] border border-line/70 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
                    <TreePine className="size-3.5 text-brand" />
                    {t("أنواع الأشجار والكميات", "Tree species & quantities")}
                  </p>
                  <p className="mt-0.5 text-[9px] leading-snug text-charcoal/45">
                    {t(
                      "أضف نوعاً أو أكثر لكل حملة، وحدّد عدد الأشجار المزروعة من كل نوع.",
                      "Add one or more species per campaign and set how many trees of each are planted.",
                    )}
                  </p>
                </div>
                <span className="rounded-full bg-mint-soft px-2.5 py-1 font-mono text-[10px] font-bold text-brand">
                  {count} {t("شجرة", "trees")}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {speciesList.map((row) => {
                  const selectedValue = row.custom ? "__custom" : row.speciesAr;
                  return (
                    <div
                      key={row.id}
                      className="rounded-2xl border border-line/70 bg-cream/40 p-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <div className="relative min-w-0 flex-1">
                          <select
                            value={selectedValue}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === "__custom") {
                                updateSpeciesRow(row.id, {
                                  custom: true,
                                  speciesAr: "",
                                  speciesEn: "",
                                });
                                return;
                              }
                              const preset = SPECIES.find((sp) => sp.ar === value);
                              if (preset) {
                                updateSpeciesRow(row.id, {
                                  custom: false,
                                  speciesAr: preset.ar,
                                  speciesEn: preset.en,
                                });
                              }
                            }}
                            className="w-full appearance-none rounded-xl border border-line bg-white px-3 py-2 pe-8 text-[11px] font-semibold text-forest outline-none focus:border-brand"
                          >
                            {SPECIES.map((sp) => (
                              <option key={sp.ar} value={sp.ar}>
                                {lang === "ar" ? sp.ar : sp.en}
                              </option>
                            ))}
                            <option value="__custom">
                              {t("نوع مخصص…", "Custom species…")}
                            </option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 size-3.5 -translate-y-1/2 text-charcoal/35" />
                        </div>
                        <input
                          type="number"
                          min={1}
                          max={300}
                          value={row.count}
                          onChange={(e) =>
                            updateSpeciesRow(row.id, {
                              count: Math.max(
                                1,
                                Math.min(300, Number(e.target.value) || 1),
                              ),
                            })
                          }
                          aria-label={t("عدد الأشجار", "Tree count")}
                          className="w-20 shrink-0 rounded-xl border border-line bg-white px-2 py-2 text-center text-[11px] font-bold text-forest outline-none focus:border-brand"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpeciesRow(row.id)}
                          disabled={speciesList.length === 1}
                          aria-label={t("حذف النوع", "Remove species")}
                          className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-white text-charcoal/45 transition hover:border-red-200 hover:text-red-500 disabled:opacity-30"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      {row.custom && (
                        <input
                          value={row.speciesAr}
                          onChange={(e) =>
                            updateSpeciesRow(row.id, {
                              speciesAr: e.target.value,
                              speciesEn: e.target.value,
                            })
                          }
                          placeholder={t(
                            "أدخل نوع الشجرة يدوياً — مثال: توت، لوز…",
                            "Type the species manually — e.g. Mulberry, Almond…",
                          )}
                          className="mt-2 w-full rounded-xl border border-brand/40 bg-white px-3 py-2 text-[11px] outline-none focus:border-brand"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addSpeciesRow}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-dashed border-brand/40 bg-white px-3 py-1.5 text-[10px] font-bold text-brand transition hover:bg-mint-soft"
              >
                <Plus className="size-3.5" />
                {t("إضافة نوع آخر", "Add Another Species")}
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-2xl bg-mint-soft/60 p-3 text-[10px] leading-relaxed text-brand-dark/70">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {t(
                "يُحسب إجمالي الأشجار تلقائياً من كميات الأنواع، وتُسجَّل الأشجار بإحداثيات صف وعمود لإحصائيات الأنواع.",
                "The tree total is computed automatically from the species quantities, and trees are registered with row/column coordinates for species statistics.",
              )}
            </div>
          </div>
        )}

        {step === 1 && !isEdit && (
          <div className="grid gap-4 animate-fade-up lg:grid-cols-[1fr_1.05fr]">
            <div className="space-y-4">
              <div className="rounded-2xl border border-line/70 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-charcoal/65">
                    {t("إجمالي الأشجار (تلقائي)", "Total trees (automatic)")}
                  </span>
                  <span className="font-display text-lg font-extrabold text-brand">
                    {count}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {speciesList.map((row) => (
                    <span
                      key={row.id}
                      className="rounded-full bg-mint-soft px-2.5 py-1 text-[9.5px] font-bold text-brand"
                    >
                      {(lang === "ar" ? row.speciesAr : row.speciesEn) || "—"} (
                      {row.count})
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[9px] leading-snug text-charcoal/40">
                  {t(
                    "عدّل الكميات من خطوة معلومات الحملة — يُحدَّث الإجمالي تلقائياً.",
                    "Adjust quantities in the campaign details step — the total updates automatically.",
                  )}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-charcoal/65">
                  {t("نمط التوزيع", "Layout mode")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setLayout("grid")}
                    className={cn(
                      "rounded-2xl border p-3 text-start transition",
                      layout === "grid"
                        ? "border-brand bg-mint-soft"
                        : "border-line bg-white hover:border-brand/30",
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-forest">
                      <Grid3X3 className="size-4 text-brand" />
                      {t("شبكة / مصفوفة", "Grid / matrix")}
                    </span>
                    <p className="mt-1 text-[9px] leading-snug text-charcoal/45">
                      {t("توزيع متوازن صفوفاً وأعمدة", "Balanced rows and columns")}
                    </p>
                  </button>
                  <button
                    onClick={() => setLayout("rows")}
                    className={cn(
                      "rounded-2xl border p-3 text-start transition",
                      layout === "rows"
                        ? "border-brand bg-mint-soft"
                        : "border-line bg-white hover:border-brand/30",
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-forest">
                      <Rows3 className="size-4 text-brand" />
                      {t("خطوط مستقيمة", "Straight rows")}
                    </span>
                    <p className="mt-1 text-[9px] leading-snug text-charcoal/45">
                      {t("صفوف طويلة على محور واحد", "Long rows on one axis")}
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-charcoal/65">
                  <span className="flex items-center gap-1.5">
                    <Ruler className="size-3.5 text-brand" />
                    {t("مسافة التباعد", "Spacing distance")}
                  </span>
                  <span className="font-mono text-[11px] text-brand">{spacing} m</span>
                </label>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={spacing}
                  onChange={(e) => setSpacing(Number(e.target.value))}
                  className="w-full accent-[#16865B]"
                />
                <div className="flex justify-between text-[8.5px] text-charcoal/35">
                  <span>2 m</span>
                  <span>6 m</span>
                  <span>10 m</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: t("صفوف", "Rows"), value: rows },
                  { label: t("أعمدة", "Columns"), value: cols },
                  {
                    label: t("مساحة تقريبية", "Approx. area"),
                    value: `${Math.round(((cols - 1) * spacing * (rows - 1) * spacing) / 100)} a`,
                  },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl bg-cream/80 p-2.5 text-center">
                    <p className="font-display text-lg font-bold text-forest">{stat.value}</p>
                    <p className="text-[8.5px] text-charcoal/40">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Live grid preview */}
            <div className="rounded-[22px] border border-line/70 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-forest">
                  <LayoutGrid className="size-3.5 text-brand" />
                  {t("معاينة المخطط الميداني", "Field layout preview")}
                </p>
                <Badge tone="mint">
                  {layout === "grid" ? t("مصفوفة", "Grid") : t("صفوف", "Rows")}
                </Badge>
              </div>
              <div className="mt-3 max-h-[280px] overflow-auto rounded-xl bg-[#F1F7EE] p-3 map-dots">
                <div
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${Math.min(cols, 16)}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: Math.min(count, 120) }).map((_, i) => {
                    const row = Math.floor(i / cols) + 1;
                    const col = (i % cols) + 1;
                    return (
                      <span
                        key={i}
                        title={`R${row} / C${col}`}
                        className="group relative grid aspect-square place-items-center rounded-full bg-brand/15 text-[7px] font-bold text-brand transition hover:bg-brand hover:text-white"
                      >
                        <span className="size-1.5 rounded-full bg-brand group-hover:bg-white" />
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-[8.5px] text-charcoal/40">
                <span>
                  {count > 120
                    ? t(`معاينة أول 120 من ${count} شجرة`, `Previewing 120 of ${count} trees`)
                    : t(`${count} شجرة موزعة`, `${count} trees laid out`)}
                </span>
                <span>
                  {cols} × {rows} · {spacing} m
                </span>
              </div>
              <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#FBF2DC]/70 px-2.5 py-2 text-[8.5px] leading-snug text-[#8A6516]">
                <Grid3X3 className="mt-0.5 size-3 shrink-0" />
                {t(
                  "كل نقطة تمثل شجرة. الإحداثيات (صف/عمود) تُستخدم لاسترجاع رقم الشجرة من مخطط الحملة.",
                  "Each dot is a tree. Row/column coordinates recover its ID from the campaign layout.",
                )}
              </div>
            </div>
          </div>
        )}

        {step === finalStep && (
          <div className="space-y-4 animate-fade-up">
            <div className="overflow-hidden rounded-[22px] border border-line/70 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-forest px-4 py-3 text-white">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-mint/60">
                    {t("ملخص الحملة", "CAMPAIGN SUMMARY")}
                  </p>
                  <h3 className="font-display text-base font-bold">
                    {lang === "ar" ? nameAr : nameEn || nameAr}
                  </h3>
                  <p className="text-[10px] text-white/50">
                    {lang === "ar" ? muni.nameAr : muni.nameEn} · {formatDate(date, lang)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Badge tone="white">{count} {t("شجرة", "trees")}</Badge>
                  <Badge tone="white">{layout === "grid" ? t("شبكة", "Grid") : t("صفوف", "Rows")}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
                {[
                  { label: t("البلدية", "Municipality"), value: muni.code },
                  { label: t("الأنواع", "Species"), value: `${speciesList.length}` },
                  { label: t("التباعد", "Spacing"), value: `${spacing} m` },
                  { label: t("الأبعاد", "Dimensions"), value: `${cols}×${rows}` },
                  { label: t("خط العرض", "Latitude"), value: lat.trim() ? formatCoordinate(parseCoordinate(lat)) : "—" },
                  { label: t("خط الطول", "Longitude"), value: lng.trim() ? formatCoordinate(parseCoordinate(lng)) : "—" },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-[8.5px] uppercase tracking-wide text-charcoal/35">{item.label}</p>
                    <p className="mt-0.5 text-[11.5px] font-bold text-forest">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 border-t border-line/60 px-4 py-3">
                {speciesList.map((row) => (
                  <span
                    key={row.id}
                    className="rounded-full bg-mint-soft px-2.5 py-1 text-[9.5px] font-bold text-brand"
                  >
                    {(lang === "ar" ? row.speciesAr : row.speciesEn) || "—"} (
                    {row.count})
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line/70 bg-white p-4">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-forest">
                  <QrCode className="size-3.5 text-brand" />
                  {t("رمز QR واحد للموقع", "One QR code for the site")}
                </p>
                <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-cream/70 px-3 py-2.5">
                  <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-line">
                    <QrCode className="size-8 text-forest" strokeWidth={1.4} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10.5px] font-bold text-forest" dir="ltr">
                      /scan?code=…
                    </p>
                    <p className="mt-0.5 text-[9px] leading-snug text-charcoal/45">
                      {t(
                        "مسح الرمز يفتح بطاقة الموقع: الاسم، البلدية، التاريخ، الجهة المنظمة، إجمالي الأشجار والأنواع، وحالة الموقع.",
                        "Scanning opens the site card: name, municipality, date, organizer, tree/species totals and site status.",
                      )}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[9px] text-charcoal/45">
                  <span className="rounded-full bg-mint-soft px-2 py-0.5 font-semibold text-brand">
                    {organizer.trim() || t("بدون جهة منظمة", "No organizer")}
                  </span>
                  <span className="rounded-full border border-line px-2 py-0.5 font-semibold text-forest">
                    {count} {t("شجرة", "trees")}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-line/70 bg-white p-4">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-forest">
                  <Check className="size-3.5 text-brand" />
                  {t("ما سيتم إصداره", "What gets issued")}
                </p>
                <ul className="mt-2 space-y-1.5 text-[9.5px] text-charcoal/55">
                  {[
                    t("لافتة ميدانية واحدة مقاس A4", "One A4 field sign"),
                    t("رمز QR واحد عالي الدقة لكل موقع", "One high-resolution QR code per site"),
                    t("بطاقة موقع كاملة تُعرض عند المسح", "A full site card shown on scan"),
                    t("إحصائيات الأنواع من الأشجار المسجّلة", "Species statistics from registered trees"),
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <Check className="size-3 text-brand" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl bg-mint-soft/60 p-3 text-[10px] leading-relaxed text-brand-dark/70">
              <Sprout className="mt-0.5 size-3.5 shrink-0" />
              {t(
                "بعد الإنشاء، ستفتح لافتة الموقع للطباعة مباشرة. تبقى الأشجار مسجّلة داخل الحملة لحساب الإحصائيات ومتابعة الرعاية.",
                "After creation, the site sign opens for printing automatically. Trees stay registered within the campaign for statistics and care tracking.",
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Progress
            value={((step + 1) / steps.length) * 100}
            className="h-1.5 flex-1"
          />
          <span className="text-[9px] font-semibold text-charcoal/40">
            {step + 1}/{steps.length}
          </span>
        </div>
      </div>
    </Modal>
  );
}
