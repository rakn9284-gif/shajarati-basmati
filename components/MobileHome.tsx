"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Calendar,
  Camera,
  Leaf,
  MapPin,
  Plus,
  QrCode,
  Search,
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
  const { stats, user, campaigns, municipalities, openModal, setActiveMunicipality } =
    useApp();
  const [search, setSearch] = useState("");

  // Add-campaign is strictly admin-only: Super Admin (or legacy state admin)
  // and Municipality Admin. Volunteers and guests never see the CTA.
  const canAddCampaign = isPrivilegedRole(user?.role);

  const successRate = stats.survivalRate || 100;
  const volunteerCount = stats.volunteers || 32;
  const treeCount = stats.totalTrees || 64;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = search.trim();
    if (!term) return;

    const lower = term.toLowerCase();
    const campaign = campaigns.find(
      (item) =>
        item.nameAr.includes(term) || item.nameEn.toLowerCase().includes(lower),
    );
    if (campaign) {
      openModal({ type: "site", campaignId: campaign.id });
      return;
    }

    const municipality = municipalities.find(
      (item) =>
        item.nameAr.includes(term) || item.nameEn.toLowerCase().includes(lower),
    );
    if (municipality) {
      setActiveMunicipality(municipality.id);
      router.push("/map");
      return;
    }

    router.push(`/map?q=${encodeURIComponent(term)}`);
  };

  return (
    <div className="space-y-5 md:flex md:h-full md:min-h-0 md:flex-col md:justify-between md:space-y-0">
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
                ولاية سكيكدة - 38 بلدية
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold text-emerald-50 ring-1 ring-white/15">
                <Calendar className="size-3.5 text-amber-300" />
                برنامج التشجير 2026
              </span>
            </div>

            <h1 className="mt-5 text-[26px] font-extrabold leading-[1.35] tracking-tight drop-shadow-sm sm:text-[32px]">
              ندير حملات التشجير،{" "}
              <span className="relative inline-block text-amber-400">
                ونوثّق مواقعها حتى تنمو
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
              منصة رقمية موحدة لإدارة حملات التشجير والحفاظ على البيئة في ولاية
              سكيكدة.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/scan"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[13px] font-extrabold text-emerald-950 shadow-lg transition hover:bg-emerald-50 active:scale-[0.99]"
              >
                <Camera className="size-4.5" />
                امسح رمز الموقع
              </Link>
              {canAddCampaign && (
                <Link
                  href="/campaigns/new"
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-950/40 px-5 py-3 text-[12.5px] font-bold text-white transition hover:bg-emerald-950/60 active:scale-[0.99]"
                >
                  <Plus className="size-4.5" />
                  إضافة حملة تشجير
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
                  معدل النجاح
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 border-x border-white/20 px-1 text-center">
                <span className="flex items-center gap-1.5 text-lg font-extrabold leading-none text-white">
                  <Users className="size-4 text-amber-300" />+{volunteerCount}
                </span>
                <span className="mt-1 text-[9.5px] font-medium text-emerald-50/70">
                  متطوع نشط
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 px-1 text-center">
                <span className="flex items-center gap-1.5 text-lg font-extrabold leading-none text-white">
                  <Trees className="size-4 text-amber-300" />
                  {treeCount}
                </span>
                <span className="mt-1 text-[9.5px] font-medium text-emerald-50/70">
                  شجرة مسجلة
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Panoramic split hero — desktop only, matching the reference mockup. */}
      <section className="relative hidden overflow-hidden md:flex md:min-h-0 md:flex-1 md:flex-col md:justify-center md:py-6 lg:py-8">
        <div aria-hidden className="absolute inset-0 bg-[#f4f8ef]">
          <Image
            src="/images/hero-seedling.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[28%_center]"
          />
        </div>

        {/* Soft sage mist transition over the right-hand content column. */}
        <div
          aria-hidden
          className="absolute inset-y-0 end-0 w-[68%] bg-gradient-to-l from-[#f8fbf5] via-[#f8fbf5]/95 to-transparent"
        />
        <svg
          aria-hidden
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M1440 0 L1440 520 L790 520 C650 435 555 335 610 235 C665 135 715 65 665 0 Z"
            fill="#f8fbf5"
            fillOpacity="0.96"
          />
          <path
            d="M1440 0 L1440 520 C1210 500 1015 445 820 325 C650 218 470 150 665 0"
            stroke="#165127"
            strokeOpacity="0.09"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M1440 0 L1440 520 C1290 476 1120 395 950 275 C805 172 660 112 700 0"
            stroke="#165127"
            strokeOpacity="0.055"
            strokeWidth="2"
            fill="none"
          />
        </svg>

        {/* Botanical leaves framing the outer edges. */}
        <svg
          aria-hidden
          viewBox="0 0 220 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -start-10 inset-y-0 h-full w-64 text-[#165127]/10"
        >
          <path d="M-10 470C25 410 32 330 18 250C70 300 78 380 52 470Z" fill="currentColor" />
          <path d="M24 330C70 280 130 260 186 274C140 320 82 342 24 330Z" fill="currentColor" />
          <path d="M8 190C42 140 88 112 140 108C112 160 64 192 8 190Z" fill="currentColor" />
          <path d="M-8 90C24 54 62 34 102 32C82 72 44 96-8 90Z" fill="currentColor" />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 220 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -end-12 inset-y-0 h-full w-56 text-[#2e7d32]/10"
        >
          <path d="M230 480C190 420 182 340 196 260C144 310 136 390 162 480Z" fill="currentColor" />
          <path d="M196 320C150 270 90 250 34 264C80 310 138 332 196 320Z" fill="currentColor" />
        </svg>

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-8 px-8 md:h-full md:min-h-0">
          <div className="col-span-7 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-1.5 text-[11px] font-extrabold text-[#165127] shadow-sm ring-1 ring-emerald-100">
              <Leaf className="size-4 text-[#2e7d32]" strokeWidth={2.2} />
              معاً .. لبيئة خضراء ومستقبل أفضل،
            </span>

            <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-snug tracking-tight text-[#165127] lg:text-4xl">
              <span className="block">ندير حملات التشجير،</span>
              <span className="block">ونوثق مواقعها حتى تنمو</span>
            </h1>

            <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-emerald-950/60 lg:text-sm">
              منصة رقمية موحدة لإدارة حملات التشجير والحفاظ على البيئة في ولاية
              سكيكدة
            </p>

            <form
              onSubmit={handleSearch}
              role="search"
              className="mt-4 flex h-11 w-full max-w-xl items-center rounded-full bg-white px-5 shadow-md ring-1 ring-emerald-100 transition focus-within:ring-2 focus-within:ring-emerald-300"
            >
              <Search className="size-5 shrink-0 text-emerald-700/55" strokeWidth={2} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                type="search"
                aria-label="ابحث عن حملة أو موقع"
                placeholder="ابحث عن حملة أو موقع ..."
                className="h-full w-full min-w-0 bg-transparent px-3 text-[13px] text-[#165127] outline-none placeholder:text-emerald-950/35"
              />
              <button
                type="submit"
                aria-label="بحث"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-[#165127] text-white transition hover:bg-emerald-900"
              >
                <ArrowLeft className="size-4" strokeWidth={2.2} />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Floating live metrics overlapping the hero's bottom edge. */}
      <div className="relative z-20 -mt-10 mx-auto hidden max-w-5xl grid-cols-3 gap-4 md:-mt-7 md:grid lg:gap-6">
        {[
          {
            value: `${successRate}%`,
            label: "معدل النجاح",
            icon: Leaf,
          },
          {
            value: `+${volunteerCount}`,
            label: "متطوع نشط",
            icon: Users,
          },
          {
            value: `${treeCount}`,
            label: "شجرة مسجلة",
            icon: Trees,
          },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="relative flex items-center justify-between overflow-hidden rounded-3xl bg-white px-6 py-4 shadow-lg ring-1 ring-emerald-100 md:px-5 md:py-2.5"
            >
              <span className="absolute inset-y-3 start-0 w-1 rounded-full bg-[#165127]/65" />
              <div>
                <p className="text-2xl font-extrabold leading-none text-[#165127] md:text-xl lg:text-2xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-[11.5px] font-semibold text-emerald-950/50 md:mt-1 md:text-[10.5px] lg:text-[11.5px]">
                  {metric.label}
                </p>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-100 text-[#2e7d32] md:size-9">
                <Icon className="size-5 md:size-4" strokeWidth={2} />
              </span>
            </div>
          );
        })}
      </div>

      {/* Desktop action card + Skikda satellite map preview. */}
      <div className="mx-auto mt-8 hidden max-w-6xl grid-cols-2 gap-6 md:mt-4 md:grid md:h-40 lg:h-44">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#e8f5d6] to-[#d9edc2] p-7 shadow-md md:p-5">
          <div className="relative z-10 flex items-center justify-between gap-5">
            <div className="relative shrink-0">
              <Image
                src="/images/seedling-mini.svg"
                alt="شتلة تنمو من التربة"
                width={180}
                height={180}
                unoptimized
                className="h-24 w-24 shrink-0 drop-shadow-[0_18px_22px_rgba(22,81,39,0.22)] lg:h-28 lg:w-28"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold leading-snug text-[#165127] lg:text-xl">
                أضف حملة تشجير جديدة
              </h2>
              <p className="mt-1 text-[11px] font-medium text-emerald-900/55 lg:text-xs">
                معاً نزرع الأمل في سكيكدة
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {canAddCampaign && (
                  <Link
                    href="/campaigns/new"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#165127] px-5 py-2 text-[11px] font-bold text-white shadow-md transition hover:bg-emerald-900 active:scale-[0.99] lg:px-6 lg:py-2.5 lg:text-xs"
                  >
                    <Plus className="size-4" strokeWidth={2.4} />
                    إضافة حملة
                  </Link>
                )}
                <Link
                  href="/scan"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#165127] bg-white px-5 py-2 text-[11px] font-bold text-[#165127] transition hover:bg-emerald-50 active:scale-[0.99] lg:px-6 lg:py-2.5 lg:text-xs"
                >
                  <QrCode className="size-4" strokeWidth={2.2} />
                  امسح QR
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Link
          href="/map"
          className="group relative min-h-[210px] overflow-hidden rounded-3xl shadow-md ring-1 ring-emerald-100 md:h-full md:min-h-0"
          aria-label="عرض خريطة ولاية سكيكدة"
        >
          <Image
            src="/images/skikda-map-preview.png"
            alt="صورة جوية لولاية سكيكدة وسواحلها وغاباتها"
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
              strokeOpacity="0.88"
              strokeWidth="1.2"
            />
          </svg>

          {MAP_PINS.map((pin, index) => (
            <span
              key={index}
              className="absolute z-10 -translate-x-1/2 -translate-y-full"
              style={{ top: pin.top, left: pin.left }}
            >
              <span className="grid size-7 place-items-center rounded-full bg-[#2e7d32] text-white shadow-[0_8px_20px_rgba(0,0,0,0.45)] ring-2 ring-white lg:size-8">
                <Trees className="size-3.5 lg:size-4" strokeWidth={2.4} />
              </span>
              <span className="mx-auto block h-1.5 w-px bg-[#2e7d32]" />
            </span>
          ))}

          <span className="absolute start-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#165127] px-3 py-1.5 text-[10px] font-bold text-white shadow-md">
            <MapPin className="size-3.5" strokeWidth={2.2} />
            ولاية سكيكدة
          </span>

          <span className="absolute bottom-3 end-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#165127] px-4 py-2 text-[11px] font-bold text-white shadow-md transition group-hover:bg-emerald-900">
            عرض الخريطة ←
          </span>
        </Link>
      </div>
    </div>
  );
}
