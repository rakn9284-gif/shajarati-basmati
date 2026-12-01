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
  label: string;
  aliases?: string[];
};

const DESKTOP_NAV: NavLink[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/map", label: "الخريطة" },
  { href: "/journal", label: "المجلة", aliases: ["/magazine"] },
];

/** Mobile-first brand header that expands into the full desktop top navbar. */
export default function Header() {
  const { lang, toggleLang, user, activities } = useApp();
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
            aria-label="حملتي — الرئيسية"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-emerald-100 bg-white/95 text-emerald-600 shadow-sm">
              <Sprout className="size-6" strokeWidth={2.2} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-lg font-extrabold tracking-tight text-emerald-950">
                حملتي
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-semibold text-emerald-700/70">
                — منصة ولاية سكيكدة —
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/scan"
              aria-label="مسح QR"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-3 py-2 text-[10.5px] font-bold text-white shadow-sm transition hover:bg-emerald-900",
                pathname === "/scan" && "bg-emerald-950",
              )}
            >
              <QrCode className="size-3.5" strokeWidth={2.1} />
              مسح QR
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
                aria-label="الإشعارات"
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
                    aria-label="إغلاق الإشعارات"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute end-0 top-12 z-50 w-[280px] overflow-hidden rounded-3xl border border-emerald-100 bg-white p-3 shadow-xl animate-fade-up">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-950">
                      <Activity className="size-3.5 text-emerald-600" />
                      آخر التحديثات
                    </p>
                    {activities.length === 0 ? (
                      <p className="py-4 text-center text-[10.5px] text-emerald-950/45">
                        لا توجد تحديثات حالياً.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {activities.slice(0, 4).map((item) => (
                          <p
                            key={item.id}
                            className="rounded-2xl bg-emerald-50/70 px-3 py-2 text-[10.5px] leading-snug text-emerald-950/70"
                          >
                            {item.textAr}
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
              aria-label="حسابي"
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
      <div className="hidden md:flex md:justify-center">
        <header className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 border-x border-b border-emerald-100/80 bg-white/85 px-8 shadow-[0_18px_45px_-35px_rgba(6,78,59,0.55)] backdrop-blur-xl md:rounded-b-3xl">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="حملتي — الرئيسية">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-[#165127] ring-1 ring-emerald-100">
              <Sprout className="size-6" strokeWidth={2.2} />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-[#165127]">
                حملتي
              </span>
              <span className="mt-0.5 block text-[10.5px] font-semibold text-emerald-700/65">
                منصة ولاية سكيكدة
              </span>
            </span>
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="flex items-center justify-center gap-1 lg:gap-2"
          >
            {DESKTOP_NAV.map((link) => {
              const active = isActive(link);
              const Icon = link.href === "/map" ? MapPin : link.href === "/journal" ? BookOpen : null;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-[13px] font-bold transition",
                    active
                      ? "bg-[#165127] px-6 py-2.5 text-white shadow-sm"
                      : "px-4 py-2.5 text-[#165127]/60 hover:bg-emerald-50 hover:text-[#165127]",
                  )}
                >
                  {Icon && <Icon className="size-4" strokeWidth={2} />}
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-6 bottom-1 h-0.5 rounded-full bg-white/45" />
                  )}
                </Link>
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

            <Link
              href="/profile"
              aria-label="حسابي والإدارة"
              title="حسابي والإدارة"
              className="inline-flex items-center gap-1.5 rounded-full p-0.5 transition hover:bg-emerald-50"
            >
              <span className="grid size-10 place-items-center rounded-full bg-[#165127] text-white shadow-sm ring-2 ring-white">
                {user ? (
                  <span className="text-[12px] font-extrabold">
                    {user.firstName.slice(0, 1)}
                    {user.lastName.slice(0, 1)}
                  </span>
                ) : (
                  <UserRound className="size-5" strokeWidth={2} />
                )}
              </span>
              <ChevronDown className="size-3.5 text-[#165127]/60" strokeWidth={2.4} />
            </Link>
          </div>
        </header>
      </div>
    </>
  );
}
