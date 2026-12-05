"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import AppShell from "./AppShell";
import TranslatedNotice from "./TranslatedNotice";
import type { ModalState } from "@/lib/types";

/**
 * Public landing page for a planting site. The QR deep link still points at
 * `/scan?code=…` (so printed signs keep working); this route gives the same
 * detail card a stable shareable URL of its own.
 */
export default function SiteLanding() {
  const params = useParams<{ id?: string | string[] }>();
  const raw = params?.id;
  const id = decodeURIComponent(Array.isArray(raw) ? raw[0] ?? "" : raw ?? "");
  const initialModal = useMemo<ModalState>(
    () => ({ type: "site", campaignId: id }),
    [id],
  );

  return (
    <AppShell initialModal={initialModal}>
      <TranslatedNotice
        icon="qr"
        titleAr="بطاقة موقع التشجير"
        titleEn="Planting site card"
        bodyAr="تُفتح البطاقة الكاملة تلقائياً: الموقع على الخريطة، جدول السقي الذكي، الأشجار والأنواع، وسجل الرعاية والتوثيق."
        bodyEn="The full card opens automatically: map location, smart watering schedule, trees and species, plus the care and photo timeline."
        ctaAr="العودة للرئيسية"
        ctaEn="Back to home"
        href="/"
      />
    </AppShell>
  );
}
