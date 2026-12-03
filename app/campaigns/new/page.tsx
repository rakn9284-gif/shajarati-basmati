import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import TranslatedNotice from "@/components/TranslatedNotice";
import type { ModalState } from "@/lib/types";

export const metadata: Metadata = {
  title: "إضافة حملة تشجير",
};

const NEW_CAMPAIGN_MODAL: ModalState = { type: "campaign" };

export default function NewCampaignPage() {
  return (
    <AppShell initialModal={NEW_CAMPAIGN_MODAL}>
      <TranslatedNotice
        icon="plus"
        titleAr="إضافة حملة تشجير"
        titleEn="Add a planting campaign"
        bodyAr="حدد البلدية، أضف أنواع الأشجار وكمياتها، ثم ثبّت نقطة الموقع على الخريطة قبل الحفظ."
        bodyEn="Choose the municipality, add tree species and quantities, then set the site pin on the map before saving."
        ctaAr="العودة للرئيسية"
        ctaEn="Back to home"
        href="/"
      />
    </AppShell>
  );
}
