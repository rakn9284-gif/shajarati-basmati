import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import ScanLauncher from "@/components/ScanLauncher";
import TranslatedNotice from "@/components/TranslatedNotice";

export const metadata: Metadata = {
  title: "مسح كو آر",
};

export default function ScanPage() {
  return (
    <AppShell>
      <ScanLauncher />
      <TranslatedNotice
        icon="qr"
        titleAr="ماسح رمز الموقع"
        titleEn="Site QR scanner"
        bodyAr="وجّه الكاميرا نحو رمز الحملة أو الشجرة، أو افتح رابط QR مباشرة لعرض التفاصيل والموقع ونمو الأشجار — بدون تسجيل دخول."
        bodyEn="Point the camera at a campaign or tree code, or open a QR link directly to see the details, location and tree growth — no sign-in required."
        ctaAr="العودة للرئيسية"
        ctaEn="Back to home"
        href="/"
      />
    </AppShell>
  );
}
