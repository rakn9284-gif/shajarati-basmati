"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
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
import { TreeArt } from "./TreeArt";

const QUICK_LINKS = [
  {
    href: "/map",
    title: "الخريطة التفاعلية",
    body: "استعراض مواقع التشجير ودبابيس الحملات في ولاية سكيكدة.",
    icon: MapPin,
  },
  {
    href: "/scan",
    title: "فحص ومسح رمز QR",
    body: "التحقق الفوري من بطاقات الأشجار ومواقع الحملات.",
    icon: QrCode,
  },
  {
    href: "/journal",
    title: "المجلة والتوثيق",
    body: "متابعة مستجدات التشجير والتقارير الميدانية.",
    icon: BookOpen,
  },
] as const;

export default function MobileHome() {
  const { stats, user, t } = useApp();

  // Add-campaign is strictly admin-only: Super Admin (or legacy state admin)
  // and Municipality Admin. Volunteers and guests never see the CTA.
  const canAddCampaign = isPrivilegedRole(user?.role);

  const successRate = stats.survivalRate || 100;
  const volunteerCount = stats.volunteers || 32;
  const treeCount = stats.totalTrees || 64;

  return (
    <div className="space-y-5">
      {/* The shell supplies the desktop navbar; mobile keeps this compact header. */}
      <div className="md:hidden">
        <Header />
      </div>

      {/* Main hero card — compact on mobile, panoramic split on desktop */}
      <section className="relative overflow-hidden rounded-3xl bg-emerald-950 p-5 text-white shadow-xl md:grid md:grid-cols-12 md:items-center md:gap-8 md:p-8 lg:gap-12 lg:p-10">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=85")',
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

        {/* Right-hand copy on desktop; unchanged on mobile */}
        <div className="relative md:order-1 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold text-emerald-50 ring-1 ring-white/15 backdrop-blur-md">
              <MapPin className="size-3.5 text-amber-300" />
              ولاية سكيكدة - 38 بلدية
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold text-emerald-50 ring-1 ring-white/15 backdrop-blur-md">
              <Calendar className="size-3.5 text-amber-300" />
              برنامج التشجير 2026
            </span>
          </div>

          <h1 className="mt-5 text-[26px] font-extrabold leading-[1.35] tracking-tight drop-shadow-sm sm:text-[32px] md:mt-6 md:text-[36px] lg:text-[44px]">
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

          <p className="mt-4 max-w-xl text-[12px] leading-relaxed text-emerald-50/85 drop-shadow-sm md:mt-5 md:text-[13px]">
            منصة رقمية موحدة لإدارة حملات التشجير والحفاظ على البيئة في ولاية
            سكيكدة.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center">
            <Link
              href="/scan"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[13px] font-extrabold text-emerald-950 shadow-lg transition hover:bg-emerald-50 active:scale-[0.99] md:w-auto md:min-w-[190px]"
            >
              <Camera className="size-4.5" />
              امسح رمز الموقع
            </Link>
            {canAddCampaign && (
              <Link
                href="/campaigns/new"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-950/40 px-5 py-3 text-[12.5px] font-bold text-white backdrop-blur-sm transition hover:bg-emerald-950/60 active:scale-[0.99] md:w-auto md:min-w-[190px]"
              >
                <Plus className="size-4.5" />
                إضافة حملة تشجير
              </Link>
            )}
          </div>

          {/* Embedded stats bar — mobile only; desktop floats them over the visual */}
          <div className="mt-6 grid grid-cols-3 border-t border-white/20 pt-4 md:hidden">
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

        {/* Left-hand botanical visual with floating live stats — desktop only */}
        <div className="relative hidden min-h-[340px] md:order-2 md:col-span-5 md:flex lg:min-h-[420px]">
          <div className="absolute inset-2 rounded-[28px] border border-white/25 bg-white/10 p-2.5 shadow-[0_35px_90px_-45px_rgba(0,0,0,0.95)] backdrop-blur-sm lg:inset-3">
            <div className="relative size-full overflow-hidden rounded-[22px] bg-emerald-50 ring-1 ring-white/40">
              <TreeArt seed={3} className="h-full w-full" preserve="slice" />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-emerald-950/25 via-transparent to-white/10"
              />
              <span className="absolute bottom-4 start-4 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-extrabold text-emerald-900 shadow-sm ring-1 ring-emerald-100 backdrop-blur">
                سكيكدة · 38 بلدية
              </span>
            </div>
          </div>

          <div className="animate-float absolute -start-4 bottom-10 z-10 w-36 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-2xl backdrop-blur">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
              <Leaf className="size-3.5 text-amber-500" />
              {t("معدل النجاح", "Survival")}
            </span>
            <p className="mt-1 font-extrabold text-emerald-950">{successRate}%</p>
          </div>

          <div
            className="animate-float absolute -end-2 top-8 z-10 w-36 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-2xl backdrop-blur"
            style={{ animationDelay: "1.2s" }}
          >
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
              <Users className="size-3.5 text-amber-500" />
              متطوعون
            </span>
            <p className="mt-1 font-extrabold text-emerald-950">+{volunteerCount}</p>
          </div>

          <div
            className="animate-float absolute end-6 bottom-5 z-10 w-32 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-2xl backdrop-blur"
            style={{ animationDelay: "2.4s" }}
          >
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
              <Trees className="size-3.5 text-amber-500" />
              أشجار
            </span>
            <p className="mt-1 font-extrabold text-emerald-950">{treeCount}</p>
          </div>
        </div>
      </section>

      {/* Desktop-only quick access cards */}
      <div className="mt-8 hidden gap-6 md:grid md:grid-cols-3">
        {QUICK_LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group relative overflow-hidden rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_28px_60px_-40px_rgba(6,78,59,0.6)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                  <Icon className="size-6" strokeWidth={1.8} />
                </span>
                <ArrowUpRight className="size-4 text-emerald-600/50 transition group-hover:text-emerald-700" />
              </div>
              <h2 className="mt-4 text-[15px] font-extrabold text-emerald-950">
                {link.title}
              </h2>
              <p className="mt-2 text-[11.5px] leading-relaxed text-emerald-950/50">
                {link.body}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
