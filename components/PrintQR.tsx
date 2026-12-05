"use client";

import { QRCodeSVG } from "qrcode.react";
import { Printer, QrCode, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { qrDeepLink } from "@/lib/qr";
import { Modal } from "./ui";
import { LeafMark } from "./Header";

const FOREST = "#165127";
const QR_SIZE = 300;
const QR_PADDING = 24; // p-6
const QR_INNER = QR_SIZE - QR_PADDING * 2;

/** Minimal single-page A4 QR sheet for a campaign site. */
export default function PrintQR({ campaignId }: { campaignId: string }) {
  const { t, lang, campaigns, closeModal } = useApp();
  const campaign = campaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return (
      <Modal
        open
        onClose={closeModal}
        title={t("لافتة الموقع", "Site sign")}
        icon={<QrCode className="size-5" />}
        size="sm"
      >
        <p className="py-6 text-center text-[12px] text-charcoal/50">
          {t("لم يتم العثور على الحملة.", "Campaign not found.")}
        </p>
      </Modal>
    );
  }

  const campaignUrl = qrDeepLink(campaign.id);
  const brand = lang === "ar" ? "حملتي" : "Hamlati";

  return (
    <Modal
      open
      onClose={closeModal}
      size="full"
      bare
      bodyClassName="p-0"
      className="overflow-hidden"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white/85 px-4 py-3 backdrop-blur sm:px-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-forest text-mint">
              <QrCode className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-forest sm:text-lg">
                {t("لافتة تعريف موقع التشجير", "Planting site sign")}
              </h2>
              <p className="text-[10px] text-charcoal/45">
                {lang === "ar" ? campaign.nameAr : campaign.nameEn}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[11.5px] font-bold text-white transition hover:bg-brand-dark"
            >
              <Printer className="size-3.5" />
              {t("طباعة لافتة A4", "Print A4 sign")}
            </button>
            <button
              onClick={closeModal}
              className="grid size-9 place-items-center rounded-full border border-line bg-white text-charcoal/55 transition hover:text-forest"
              aria-label={t("إغلاق", "Close")}
            >
              <X className="size-4.5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-cream p-4 sm:p-6">
          <div
            id="print-area"
            dir={lang === "ar" ? "rtl" : "ltr"}
            className="mx-auto flex h-full min-h-[560px] w-full max-w-[210mm] flex-col items-center justify-center overflow-hidden bg-white px-6 py-12 shadow-sm"
          >
            {/* Framed QR with forest-green corner scan brackets */}
            <div
              className="relative flex items-center justify-center p-6"
              style={{ width: QR_SIZE, height: QR_SIZE }}
            >
              <span
                className="pointer-events-none absolute left-0 top-0 h-16 w-16 rounded-tl-2xl border-l-[5px] border-t-[5px]"
                style={{ borderColor: FOREST }}
              />
              <span
                className="pointer-events-none absolute right-0 top-0 h-16 w-16 rounded-tr-2xl border-r-[5px] border-t-[5px]"
                style={{ borderColor: FOREST }}
              />
              <span
                className="pointer-events-none absolute bottom-0 left-0 h-16 w-16 rounded-bl-2xl border-b-[5px] border-l-[5px]"
                style={{ borderColor: FOREST }}
              />
              <span
                className="pointer-events-none absolute bottom-0 right-0 h-16 w-16 rounded-br-2xl border-b-[5px] border-r-[5px]"
                style={{ borderColor: FOREST }}
              />

              <QRCodeSVG
                value={campaignUrl}
                size={QR_INNER}
                marginSize={0}
                bgColor="#ffffff"
                fgColor={FOREST}
                level="H"
              />

              {/* Two-leaf emblem centered over the QR */}
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-2"
                style={{ color: FOREST }}
              >
                <LeafMark className="size-12" />
              </div>
            </div>

            {/* Brand name only */}
            <p className="mt-8 text-5xl font-black tracking-tight" style={{ color: FOREST }}>
              {brand}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
