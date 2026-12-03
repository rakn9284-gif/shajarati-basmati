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
} from "lucide-react";
import { isPrivilegedRole } from "@/lib/data";
import { useApp } from "@/lib/store";
import Header from "./Header";

export default function MobileHome() {
  const router = useRouter();
  const { user, openModal, lang, t } = useApp();

  // Add-campaign is strictly admin-only: Super Admin (or legacy state admin)
  // and Municipality Admin. Volunteers and guests never see the CTA.
  const canAddCampaign = isPrivilegedRole(user?.role);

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
    "Together .. for a green environment and a better future.",
  );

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
          <div className="flex w-full max-w-xl flex-col gap-3 pb-8 text-start md:gap-2 md:pb-4 md:pt-4">
            <span className="mt-1 mb-2 inline-flex min-h-7 shrink-0 items-center gap-2 self-start rounded-full bg-white/75 px-3.5 py-1.5 text-[12px] font-extrabold leading-none text-[#165127] shadow-sm ring-1 ring-[#165127]/10 backdrop-blur-sm">
              <MapPin className="size-4 text-[#2e7d32]" strokeWidth={2.2} />
              {t("ولاية سكيكدة - 38 بلدية", "Skikda Province - 38 Municipalities")}
            </span>

            <h1 className="text-3xl font-black leading-[1.12] tracking-tight text-[#165127] xl:text-[42px]">
              <span className="block">{t("ندير حملات التشجير،", "We run afforestation campaigns,")}</span>
              <span className="block">
                {t("ونوثق مواقعها حتى تنمو", "and document their sites so they grow")}
              </span>
            </h1>

            <p className="flex items-center gap-2 text-sm font-bold text-[#2e7d32] xl:text-base">
              <Leaf className="size-4 shrink-0 text-[#2e7d32]" strokeWidth={2.2} />
              {heroSubtitle}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3 md:mt-0">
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

      {/* Desktop action card + Skikda terrain map preview. */}
      <div className="mx-auto mb-4 mt-4 hidden w-full max-w-7xl grid-cols-2 gap-6 px-8 md:mt-6 md:mb-5 md:grid md:h-48 xl:h-52">
        {/* Right card (first in RTL): botanical seedling feature. */}
        <button
          type="button"
          onClick={openCampaignCard}
          className="group relative flex items-center overflow-hidden rounded-[26px] bg-gradient-to-l from-[#eef5e8] via-white to-[#f4f8f0] py-4 pe-44 ps-7 text-start shadow-md transition hover:shadow-lg xl:pe-52"
        >
          <div className="relative z-10 min-w-0 flex-1">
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
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 end-0 w-44 overflow-hidden xl:w-52"
          >
            <Image
              src="/images/seedling-card.png"
              alt=""
              fill
              sizes="(min-width: 1280px) 208px, 176px"
              className="object-cover object-center transition duration-500 group-hover:scale-105"
            />
            <span
              aria-hidden
              className={
                isRtl
                  ? "absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-[#f4f8f0]"
                  : "absolute inset-0 bg-gradient-to-l from-transparent via-white/15 to-[#f4f8f0]"
              }
            />
          </span>
        </button>

        {/* Left card (second in RTL): Skikda terrain map preview. */}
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
              "خريطة تضاريس ولاية سكيكدة على ساحل البحر الأبيض المتوسط",
              "Terrain map of Skikda Wilaya along the Mediterranean coast",
            )}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />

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
