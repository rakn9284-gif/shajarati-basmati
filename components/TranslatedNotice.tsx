"use client";

import Link from "next/link";
import { Plus, QrCode } from "lucide-react";
import { useApp } from "@/lib/store";

const ICONS = {
  qr: QrCode,
  plus: Plus,
} as const;

/** Shared bilingual notice card used by the public /scan and /campaigns/new pages. */
export default function TranslatedNotice({
  icon,
  titleAr,
  titleEn,
  bodyAr,
  bodyEn,
  ctaAr,
  ctaEn,
  href = "/",
}: {
  icon: keyof typeof ICONS;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  ctaAr: string;
  ctaEn: string;
  href?: string;
}) {
  const { t } = useApp();
  const Icon = ICONS[icon];

  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-6 text-center shadow-sm">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-800 text-white">
        <Icon className="size-7" />
      </span>
      <h1 className="mt-4 text-[16px] font-extrabold text-emerald-950">
        {t(titleAr, titleEn)}
      </h1>
      <p className="mt-2 text-[11px] leading-relaxed text-emerald-950/50">
        {t(bodyAr, bodyEn)}
      </p>
      <Link
        href={href}
        className="mt-4 inline-flex rounded-full bg-emerald-800 px-4 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-900"
      >
        {t(ctaAr, ctaEn)}
      </Link>
    </div>
  );
}
