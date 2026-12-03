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

      {/* Full-bleed panoramic hero — desktop only, matching the reference mockup. */}
      <section className="relative hidden w-full overflow-hidden bg-[#f8fbf5] md:flex md:min-h-0 md:flex-1 md:items-center">
        <div aria-hidden className="absolute inset-y-0 left-0 w-full bg-[#eef4e5] md:w-[55%]">
          <Image
            src="/images/hero-seedling.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#f8fbf5]/40" />
        </div>
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 w-[52%] bg-gradient-to-l from-[#f8fbf5] via-[#f8fbf5]/90 to-transparent"
        />

        {/* Multi-layered organic arc sweeping from top-centre to bottom-left. */}
        <svg
          aria-hidden
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M1440 0 L1440 600 L510 600 C645 500 790 405 842 320 C894 235 858 112 800 0 Z"
            fill="#f8fbf5"
            fillOpacity="0.97"
          />
          <path
            d="M1440 0 L1440 600 L640 600 C770 505 900 410 948 320 C996 230 962 112 900 0 Z"
            fill="#eef7e8"
            fillOpacity="0.60"
          />
          <path
            d="M1440 0 L1440 600 L770 600 C885 510 1000 415 1050 320 C1100 225 1065 110 1010 0 Z"
            fill="#ffffff"
            fillOpacity="0.45"
          />
          <path
            d="M800 0 C858 112 894 235 842 320 C790 405 645 500 510 600"
            stroke="#165127"
            strokeOpacity="0.10"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M900 0 C962 112 996 230 948 320 C900 410 770 505 640 600"
            stroke="#165127"
            strokeOpacity="0.055"
            strokeWidth="2"
            fill="none"
          />
        </svg>

        {/* Botanical leaves peeking from the far-left edge and bottom-right corner. */}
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

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-12 px-10">
          <div className="col-span-6 flex flex-col justify-center gap-2.5 pb-8 text-right">
            <span className="inline-flex items-center gap-2 self-start text-[12px] font-extrabold text-[#165127]">
              <Leaf className="size-4 text-[#2e7d32]" strokeWidth={2.2} />
              معاً .. لبيئة خضراء ومستقبل أفضل،
            </span>

            <h1 className="text-3xl font-black leading-[1.18] tracking-tight text-[#165127] xl:text-[42px]">
              <span className="block">ندير حملات التشجير،</span>
              <span className="block">ونوثق مواقعها حتى تنمو</span>
            </h1>

            <p className="text-sm font-medium leading-relaxed text-slate-700 xl:text-base">
              منصة رقمية موحدة لإدارة حملات التشجير والحفاظ على البيئة في ولاية
              سكيكدة
            </p>

            <form
              onSubmit={handleSearch}
              role="search"
              className="mt-1 flex h-11 w-full max-w-md self-start items-center rounded-full border border-emerald-900/10 bg-white px-4 shadow-md transition focus-within:ring-2 focus-within:ring-emerald-300"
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
      <div className="relative z-20 -mt-7 mx-auto hidden w-full max-w-6xl grid-cols-3 gap-6 px-8 md:grid">
        {[
          {
            value: `${successRate}%`,
            label: "معدل النجاح",
            icon: Leaf,
          },
          {
            value: `${volunteerCount}+`,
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
              className="flex items-center justify-between rounded-[26px] border border-emerald-50 bg-white px-6 py-3 shadow-[0_10px_30px_rgba(22,81,39,0.10)]"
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
        <div className="relative flex items-center justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#e7f4d4] via-[#eef7df] to-[#d9ecc2] px-5 py-4 shadow-md xl:px-7 xl:py-5">
          <Image
            src="/images/seedling-mini.svg"
            alt="شتلة تنمو من التربة"
            width={180}
            height={180}
            unoptimized
            className="h-20 w-20 shrink-0 object-contain drop-shadow-[0_18px_22px_rgba(22,81,39,0.22)] xl:h-24 xl:w-24"
          />
          <div className="min-w-0 flex-1 pr-4 text-right">
            <h2 className="text-xl font-black leading-snug text-[#165127] xl:text-2xl">
              أضف حملة تشجير جديدة
            </h2>
            <p className="mb-3 text-xs text-slate-700 xl:text-sm">
              معاً نزرع الأمل في سكيكدة
            </p>
            <div className="flex items-center gap-2 xl:gap-3">
              {canAddCampaign && (
                <Link
                  href="/campaigns/new"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#165127] px-3 py-2 text-[11px] font-bold text-white shadow-md transition hover:bg-[#113f1e] xl:gap-2 xl:px-7 xl:py-2.5 xl:text-sm"
                >
                  <Plus className="size-4" strokeWidth={2.4} />
                  إضافة حملة
                </Link>
              )}
              <Link
                href="/scan"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#165127] bg-white px-2.5 py-2 text-[11px] font-bold text-[#165127] transition hover:bg-emerald-50 xl:gap-2 xl:px-6 xl:py-2.5 xl:text-sm"
              >
                <QrCode className="size-4" strokeWidth={2.2} />
                امسح QR
              </Link>
            </div>
          </div>
        </div>

        <Link
          href="/map"
          className="group relative h-full overflow-hidden rounded-[28px] shadow-md"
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
