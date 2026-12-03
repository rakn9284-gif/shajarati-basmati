"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  BookOpen,
  ChevronDown,
  Globe,
  Home,
  MapPin,
  QrCode,
  Sprout,
  UserRound,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui";

type NavLink = {
  href: string;
  ar: string;
  en: string;
  icon: typeof Home;
  aliases?: string[];
};

const DESKTOP_NAV: NavLink[] = [
  { href: "/", ar: "الرئيسية", en: "Home", icon: Home },
  { href: "/map", ar: "الخريطة", en: "Map", icon: MapPin },
  {
    href: "/journal",
    ar: "المجلة",
    en: "Magazine",
    icon: BookOpen,
    aliases: ["/magazine"],
  },
];

/** Two-leaf brand mark used in the navbar. */
function LeafMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
      <path
        d="M12 21.5c0-5.6 1.6-9.7 6.2-13.4 1.5 6.2-1 10.8-6.2 13.4Z"
        fill="currentColor"
      />
      <path
        d="M12 21.5c0-4.6-1.6-7.8-5.8-10.4-1 5.2 1 8.4 5.8 10.4Z"
        fill="currentColor"
        opacity="0.6"
      />
      <path
        d="M12 22.5V9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Mobile-first brand header that expands into the full desktop top navbar. */
export default function Header() {
  const { lang, toggleLang, user, activities, t } = useApp();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (link: NavLink) =>
    [link.href, ...(link.aliases ?? [])].some((path) =>
      path === "/"
        ? pathname === "/"
        : pathname === path || pathname.startsWith(`${path}/`),
    );

  return (
    <>
      {/* Compact mobile header — unchanged below md. */}
      <div className="md:hidden">
        <header className="mb-4 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5"
            aria-label={t("حملتي — الرئيسية", "Hamalati — Home")}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-emerald-100 bg-white/95 text-emerald-600 shadow-sm">
              <Sprout className="size-6" strokeWidth={2.2} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-lg font-extrabold tracking-tight text-emerald-950">
                {t("حملتي", "Hamalati")}
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-semibold text-emerald-700/70">
                {t("— منصة ولاية سكيكدة —", "— Skikda Wilaya Platform —")}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/scan"
              aria-label={t("مسح QR", "Scan QR")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-3 py-2 text-[10.5px] font-bold text-white shadow-sm transition hover:bg-emerald-900",
                pathname === "/scan" && "bg-emerald-950",
              )}
            >
              <QrCode className="size-3.5" strokeWidth={2.1} />
              {t("مسح QR", "Scan QR")}
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
              title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
              className="rounded-full border border-emerald-100 bg-white/95 px-2.5 py-1.5 text-[10px] font-extrabold leading-none text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              {lang === "ar" ? "EN" : "عربي"}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((value) => !value)}
                aria-label={t("الإشعارات", "Notifications")}
                aria-expanded={notificationsOpen}
                className="relative grid size-10 place-items-center rounded-full border border-emerald-100 bg-white text-emerald-900 shadow-sm transition hover:border-emerald-300"
              >
                <Bell className="size-[18px]" strokeWidth={1.9} />
                {activities.length > 0 && (
                  <span className="absolute end-1.5 top-1.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <>
                  <button
                    type="button"
                    aria-label={t("إغلاق الإشعارات", "Close notifications")}
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute end-0 top-12 z-50 w-[280px] overflow-hidden rounded-3xl border border-emerald-100 bg-white p-3 shadow-xl animate-fade-up">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-950">
                      <Activity className="size-3.5 text-emerald-600" />
                      {t("آخر التحديثات", "Latest updates")}
                    </p>
                    {activities.length === 0 ? (
                      <p className="py-4 text-center text-[10.5px] text-emerald-950/45">
                        {t("لا توجد تحديثات حالياً.", "No updates yet.")}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {activities.slice(0, 4).map((item) => (
                          <p
                            key={item.id}
                            className="rounded-2xl bg-emerald-50/70 px-3 py-2 text-[10.5px] leading-snug text-emerald-950/70"
                          >
                            {lang === "ar" ? item.textAr : item.textEn}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <Link
              href="/profile"
              aria-label={t("حسابي", "My account")}
              className="rounded-full p-0.5 ring-2 ring-emerald-500"
            >
              {user ? (
                <Avatar
                  first={user.firstName}
                  last={user.lastName}
                  color={user.avatarColor}
                  size="sm"
                  className="ring-0"
                />
              ) : (
                <span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                  <UserRound className="size-4.5" />
                </span>
              )}
            </Link>
          </div>
        </header>
      </div>

      {/* Full-width translucent desktop navbar, mounted globally by AppShell. */}
      <div className="hidden md:block">
        <header className="w-full border-b border-emerald-100/70 bg-white/75 shadow-[0_18px_45px_-38px_rgba(6,78,59,0.55)] backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 px-8">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-3"
              aria-label={t("حملتي — الرئيسية", "Hamalati — Home")}
            >
              <span className="h-9 w-px bg-emerald-900/10" />
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-[#165127] ring-1 ring-emerald-100">
                <LeafMark className="size-6" />
              </span>
              <span className="leading-tight">
                <span className="block text-lg font-extrabold tracking-tight text-[#165127]">
                  {t("حملتي", "Hamalati")}
                </span>
                <span className="mt-0.5 block text-[10.5px] font-semibold text-emerald-700/65">
                  {t("منصة ولاية سكيكدة", "Skikda Wilaya Platform")}
                </span>
              </span>
            </Link>

            <nav
              aria-label={t("التنقل الرئيسي", "Main navigation")}
              className="flex items-center justify-center gap-1 lg:gap-2"
            >
              {DESKTOP_NAV.map((link, index) => {
                const active = isActive(link);
                const Icon = link.icon;
                return (
                  <div key={link.href} className="flex items-center gap-1 lg:gap-2">
                    {index > 0 && (
                      <span className="h-5 w-px bg-emerald-900/10" aria-hidden />
                    )}
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-[13px] font-bold transition",
                        active
                          ? "bg-[#165127] px-5 py-2.5 text-white shadow-sm"
                          : "px-4 py-2.5 text-[#165127]/60 hover:bg-emerald-50 hover:text-[#165127]",
                      )}
                    >
                      <Icon className="size-4" strokeWidth={2} />
                      {t(link.ar, link.en)}
                    </Link>
                  </div>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white/90 px-3.5 py-2 text-[11px] font-extrabold text-[#165127] shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                <Globe className="size-4" strokeWidth={2} />
                <span>{lang === "ar" ? "AR" : "EN"}</span>
                <ChevronDown className="size-3.5 text-emerald-700/50" strokeWidth={2.4} />
              </button>

              <span className="h-5 w-px bg-emerald-900/10" aria-hidden />

              <Link
                href="/profile"
                aria-label={t("حسابي والإدارة", "My account & admin")}
                title={t("حسابي والإدارة", "My account & admin")}
                className="grid size-10 place-items-center rounded-full bg-[#165127] text-white shadow-sm ring-2 ring-white transition hover:bg-[#113f1e]"
              >
                {user ? (
                  <span className="text-[12px] font-extrabold">
                    {user.firstName.slice(0, 1)}
                    {user.lastName.slice(0, 1)}
                  </span>
                ) : (
                  <UserRound className="size-5" strokeWidth={2} />
                )}
              </Link>
            </div>
          </div>
        </header>
      </div>
    </>
  );
}
