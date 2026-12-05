"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Droplets,
  ImagePlus,
  ShieldCheck,
  Timer,
  X,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { compressImage } from "@/lib/image";
import {
  lastWateredForSite,
  siteWateringState,
  WATER_COLORS,
} from "@/lib/site";
import { cn, formatDate, formatNumber, todayISO } from "@/lib/utils";
import type { Campaign, Tree } from "@/lib/types";

const INTERVALS = [4, 5, 6, 7];

/**
 * Smart watering tracker: derives the last site watering, shows a colour-coded
 * countdown for the configurable interval, and logs a one-tap watering (with an
 * optional verification photo) for volunteers and admins alike.
 */
export default function SiteWateringCard({
  campaign,
  siteTrees,
  interval,
  onIntervalChange,
}: {
  campaign: Campaign;
  siteTrees: Tree[];
  interval: number;
  onIntervalChange: (value: number) => void;
}) {
  const { t, lang, activities, waterSite, addSitePhoto, notify } = useApp();
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const lastWatered = useMemo(
    () => lastWateredForSite(campaign, siteTrees, activities),
    [campaign, siteTrees, activities],
  );
  const state = useMemo(
    () => siteWateringState(lastWatered, interval),
    [lastWatered, interval],
  );
  const wateredToday = lastWatered === todayISO();
  const tone = WATER_COLORS[state.tone];

  const headline =
    state.tone === "good"
      ? t(
          `مروية جيداً — السقي القادم بعد ${formatNumber(state.daysLeft, lang)} أيام`,
          `Well watered — next watering in ${formatNumber(state.daysLeft, lang)} days`,
        )
      : state.tone === "soon"
        ? t(
            "بحاجة للسقي خلال يومين",
            "Due for watering soon",
          )
        : state.lastWatered
          ? t("بحاجة ماسة للسقي اليوم!", "Urgent watering needed!")
          : t("لم يُسجَّل سقي بعد — سجّل أول سقي", "No watering recorded yet — log the first one");

  const handleWater = async () => {
    if (saving) return;
    setSaving(true);
    const ok = waterSite(campaign.id, note.trim() || undefined);
    if (!ok) {
      setSaving(false);
      return;
    }
    if (photo) {
      try {
        const dataUrl = await compressImage(photo, 1000, 0.7);
        addSitePhoto(
          campaign.id,
          dataUrl,
          note.trim() || "توثيق عملية سقي الموقع",
          note.trim() || "Site watering verification",
        );
      } catch {
        notify(
          "تم تسجيل السقي، لكن تعذّر رفع الصورة.",
          "Watering logged, but the photo could not be attached.",
          "error",
        );
      }
    }
    setNote("");
    setPhoto(null);
    if (inputRef.current) inputRef.current.value = "";
    setSaving(false);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-line/70 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-line/60 bg-gradient-to-l from-mint-soft/70 to-white px-4 py-3">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
          <span className="grid size-7 place-items-center rounded-lg bg-forest text-mint">
            <Droplets className="size-4" />
          </span>
          {t("جدول السقي والرعاية الذكي", "Smart watering & care schedule")}
        </p>
        <label className="flex items-center gap-1 text-[9px] font-semibold text-charcoal/50">
          <Timer className="size-3" />
          {t("كل", "every")}
          <select
            value={interval}
            onChange={(event) => onIntervalChange(Number(event.target.value))}
            className="rounded-lg border border-line bg-white px-1.5 py-1 font-mono text-[10px] font-bold text-forest outline-none focus:border-brand"
            aria-label={t("فترة السقي بالأيام", "Watering interval in days")}
          >
            {INTERVALS.map((value) => (
              <option key={value} value={value}>
                {formatNumber(value, lang)}
              </option>
            ))}
          </select>
          {t("أيام", "days")}
        </label>
      </div>

      <div className="space-y-3 p-4">
        <div
          className="rounded-2xl border p-3.5"
          style={{
            borderColor: `${tone}33`,
            backgroundColor: `${tone}0F`,
          }}
        >
          <div className="flex items-start gap-2.5">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-xl text-white"
              style={{ backgroundColor: tone }}
            >
              {state.tone === "good" ? (
                <CheckCircle2 className="size-5" />
              ) : (
                <Droplets className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <p
                className="text-[12px] font-extrabold leading-snug"
                style={{ color: tone }}
              >
                {headline}
              </p>
              <p className="mt-1 text-[9.5px] text-charcoal/50">
                {t("آخر عملية سقي", "Last watered")}:{" "}
                <span className="font-semibold text-forest">
                  {lastWatered ? formatDate(lastWatered, lang) : t("—", "—")}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-xl bg-white/80 px-1 py-1.5">
              <p className="font-display text-sm font-extrabold text-forest">
                {formatNumber(state.daysElapsed, lang)}
              </p>
              <p className="text-[8px] text-charcoal/45">
                {t("منذ السقي", "days since")}
              </p>
            </div>
            <div className="rounded-xl bg-white/80 px-1 py-1.5">
              <p
                className="font-display text-sm font-extrabold"
                style={{ color: tone }}
              >
                {state.daysLeft < 0
                  ? `+${formatNumber(Math.abs(state.daysLeft), lang)}`
                  : formatNumber(state.daysLeft, lang)}
              </p>
              <p className="text-[8px] text-charcoal/45">
                {state.daysLeft < 0
                  ? t("أيام تأخير", "days late")
                  : t("أيام متبقية", "days left")}
              </p>
            </div>
            <div className="rounded-xl bg-white/80 px-1 py-1.5">
              <p className="font-display text-sm font-extrabold text-forest">
                {formatNumber(interval, lang)}
              </p>
              <p className="text-[8px] text-charcoal/45">
                {t("يوم الفترة", "day interval")}
              </p>
            </div>
          </div>
        </div>

        <div>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t(
              "ملاحظة اختيارية عن السقي (مثال: سقي عميق صباحاً)…",
              "Optional watering note (e.g. deep morning watering)…",
            )}
            className="w-full rounded-xl border border-line bg-cream/40 px-3 py-2 text-[10.5px] text-forest outline-none placeholder:text-charcoal/35 focus:border-brand"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {photo ? (
            <div className="flex items-center gap-2 rounded-xl border border-brand/25 bg-mint-soft/60 px-2 py-1.5">
              {preview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt={t("معاينة صورة السقي", "Watering photo preview")}
                  className="size-8 rounded-lg object-cover"
                />
              )}
              <span className="max-w-[8rem] truncate text-[9px] font-semibold text-brand-dark">
                {photo.name}
              </span>
              <button
                type="button"
                onClick={() => setPhoto(null)}
                className="grid size-5 place-items-center rounded-full bg-white text-charcoal/50 transition hover:text-red-600"
                aria-label={t("إزالة الصورة", "Remove photo")}
              >
                <X className="size-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-line bg-white px-2.5 py-2 text-[9.5px] font-semibold text-charcoal/55 transition hover:border-brand/40 hover:text-forest"
            >
              <ImagePlus className="size-3.5" />
              {t("إرفاق صورة توثيق (اختياري)", "Attach verification photo (optional)")}
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
          />
          <button
            type="button"
            onClick={handleWater}
            disabled={saving || wateredToday}
            className={cn(
              "ms-auto inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[11.5px] font-bold text-white shadow-sm transition sm:flex-none",
              wateredToday
                ? "bg-mint-soft text-brand-dark"
                : "bg-forest hover:bg-brand-dark",
              (saving || wateredToday) && "cursor-not-allowed opacity-80",
            )}
          >
            {wateredToday ? (
              <>
                <CheckCircle2 className="size-4" />
                {t("تم السقي اليوم 💧", "Watered Today 💧")}
              </>
            ) : (
              <>
                <Camera className="size-4" />
                {saving
                  ? t("جارٍ التسجيل…", "Saving…")
                  : t("تم السقي اليوم 💧", "Watered Today 💧")}
              </>
            )}
          </button>
        </div>

        <p className="flex items-center gap-1 text-[8.5px] leading-snug text-charcoal/35">
          <ShieldCheck className="size-3 shrink-0" />
          {t(
            "كل عملية سقي تُضاف إلى سجل الرعاية وتُحدّث عدّاد الأشجار تلقائياً.",
            "Every watering is added to the care timeline and updates the trees automatically.",
          )}
        </p>
      </div>
    </section>
  );
}
