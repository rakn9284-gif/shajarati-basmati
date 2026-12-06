"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  Download,
  ImageDown,
  Loader2,
  Share2,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { getMunicipality } from "@/lib/municipalities";
import { qrDeepLink } from "@/lib/qr";
import { formatDate, formatNumber } from "@/lib/utils";
import { formatCoordinate } from "@/lib/geo";
import type { Campaign, Tree } from "@/lib/types";
import { Modal } from "./ui";

const SIZE = 1080;
const FOREST = "#165127";
const FOREST_DARK = "#0E3A1C";
const MINT = "#CDEBD8";
const CREAM = "#F6F2E8";
const QR_DOM_ID = "hamalati-share-qr";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  width: number,
  angle: number,
  fill: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width, -length * 0.28, width * 0.75, -length * 0.82, 0, -length);
  ctx.bezierCurveTo(-width * 0.75, -length * 0.82, -width, -length * 0.28, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -length * 0.08);
  ctx.lineTo(0, -length * 0.8);
  ctx.strokeStyle = "rgba(14,58,28,0.35)";
  ctx.lineWidth = Math.max(2, length * 0.035);
  ctx.stroke();
  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  return lines;
}

/** Renders the campaign announcement poster and offers download/share. */
export default function SiteShareCard({
  campaign,
  siteTrees,
  onClose,
}: {
  campaign: Campaign;
  siteTrees: Tree[];
  onClose?: () => void;
}) {
  const { t, lang, closeModal, notify } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const [ready, setReady] = useState(false);

  const muni = getMunicipality(campaign.municipalityId);
  const muniName = lang === "ar" ? muni.nameAr : muni.nameEn;
  const totalTrees = siteTrees.length || campaign.planted || campaign.target;
  const species = useMemo(() => {
    const counts = new Map<string, { ar: string; en: string; count: number }>();
    siteTrees.forEach((tree) => {
      const key = `${tree.speciesAr}|${tree.speciesEn}`;
      const entry = counts.get(key) ?? {
        ar: tree.speciesAr,
        en: tree.speciesEn,
        count: 0,
      };
      entry.count += 1;
      counts.set(key, entry);
    });
    if (counts.size === 0 && campaign.speciesList) {
      campaign.speciesList.forEach((row) => {
        counts.set(`${row.speciesAr}|${row.speciesEn}`, {
          ar: row.speciesAr,
          en: row.speciesEn,
          count: row.count,
        });
      });
    }
    return [...counts.values()].sort((a, b) => b.count - a.count);
  }, [siteTrees, campaign.speciesList]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const qrCanvas = document.getElementById(QR_DOM_ID) as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isAr = lang === "ar";
    const fontFamily =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-cairo")
        .trim() || "Cairo, system-ui, sans-serif";
    const font = (weight: number, size: number) =>
      `${weight} ${size}px ${fontFamily}`;
    const margin = 72;
    const left = margin;
    const right = SIZE - margin;
    const brandX = isAr ? right : left;

    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.fillStyle = FOREST;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Soft coastal-forest glow + faint leaf texture.
    const glow = ctx.createRadialGradient(right - 60, 40, 20, right - 60, 40, 680);
    glow.addColorStop(0, "rgba(140,215,170,0.32)");
    glow.addColorStop(1, "rgba(140,215,170,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.save();
    ctx.globalAlpha = 0.06;
    for (let i = 0; i < 7; i += 1) {
      drawLeaf(
        ctx,
        120 + i * 150,
        940 - (i % 3) * 40,
        200,
        80,
        -0.5 + (i % 4) * 0.28,
        MINT,
      );
    }
    ctx.restore();

    // Brand row
    ctx.textBaseline = "alphabetic";
    ctx.direction = isAr ? "rtl" : "ltr";
    ctx.textAlign = isAr ? "right" : "left";
    ctx.fillStyle = MINT;
    ctx.font = font(800, 54);
    ctx.fillText(isAr ? "حملتي" : "Hamlati", brandX, 138);
    ctx.fillStyle = "rgba(246,242,232,0.72)";
    ctx.font = font(500, 26);
    ctx.fillText(
      isAr ? "منصة ولاية سكيكدة" : "Skikda Wilaya Platform",
      brandX,
      178,
    );

    const emblemX = isAr ? left + 34 : right - 34;
    drawLeaf(ctx, emblemX - 10, 130, 74, 30, -0.5, MINT);
    drawLeaf(ctx, emblemX + 26, 130, 74, 30, 0.5, "#8FD3A8");

    // Divider
    ctx.strokeStyle = "rgba(246,242,232,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, 218);
    ctx.lineTo(right, 218);
    ctx.stroke();

    // Campaign title
    const title = isAr ? campaign.nameAr : campaign.nameEn;
    const maxTitleWidth = SIZE - margin * 2;
    let titleSize = 66;
    ctx.font = font(800, titleSize);
    let lines = wrapLines(ctx, title, maxTitleWidth);
    while (lines.length > 2 && titleSize > 40) {
      titleSize -= 4;
      ctx.font = font(800, titleSize);
      lines = wrapLines(ctx, title, maxTitleWidth);
    }
    ctx.fillStyle = CREAM;
    let titleY = 310;
    lines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, brandX, titleY);
      titleY += titleSize + 12;
    });

    // Location + date
    const infoY = titleY + 34;
    ctx.fillStyle = "#A9DDBD";
    ctx.font = font(600, 30);
    ctx.fillText(
      isAr
        ? `بلدية ${muniName} · ولاية سكيكدة`
        : `${muniName} Municipality · Skikda Wilaya`,
      brandX,
      infoY,
    );
    ctx.fillStyle = "rgba(246,242,232,0.68)";
    ctx.font = font(500, 26);
    ctx.fillText(
      isAr
        ? `${formatDate(campaign.date, lang)} · ${formatCoordinate(campaign.lat)}, ${formatCoordinate(campaign.lng)}`
        : `${formatDate(campaign.date, lang)} · ${formatCoordinate(campaign.lat)}, ${formatCoordinate(campaign.lng)}`,
      brandX,
      infoY + 42,
    );

    // Stats cards
    const cardY = infoY + 84;
    const gap = 24;
    const cardW = (SIZE - margin * 2 - gap) / 2;
    const cardH = 168;
    const cards = [
      {
        value: formatNumber(totalTrees, lang),
        label: isAr ? "شجرة مزروعة" : "trees planted",
      },
      {
        value: formatNumber(species.length, lang),
        label: isAr ? "أنواع الأشجار" : "tree species",
      },
    ];
    cards.forEach((card, index) => {
      const x = isAr
        ? right - cardW - index * (cardW + gap)
        : left + index * (cardW + gap);
      ctx.fillStyle = "rgba(246,242,232,0.08)";
      roundRect(ctx, x, cardY, cardW, cardH, 26);
      ctx.fill();
      ctx.strokeStyle = "rgba(205,235,216,0.22)";
      ctx.lineWidth = 2;
      roundRect(ctx, x, cardY, cardW, cardH, 26);
      ctx.stroke();

      const centerX = x + cardW / 2;
      ctx.textAlign = "center";
      ctx.fillStyle = CREAM;
      ctx.font = font(800, 72);
      ctx.fillText(card.value, centerX, cardY + 96);
      ctx.fillStyle = "rgba(205,235,216,0.78)";
      ctx.font = font(500, 24);
      ctx.fillText(card.label, centerX, cardY + 134);
    });
    ctx.textAlign = isAr ? "right" : "left";

    // QR card geometry (also used to keep the summary clear of it).
    const qrSize = 236;
    const qrPad = 18;
    const qrX = isAr ? left : right - qrSize;
    const qrY = SIZE - margin - qrSize;

    // Species summary
    if (species.length > 0) {
      const summary = species
        .slice(0, 4)
        .map((row) =>
          `${isAr ? row.ar : row.en} ${formatNumber(row.count, lang)}`,
        )
        .join("  ·  ");
      ctx.fillStyle = "rgba(246,242,232,0.82)";
      ctx.font = font(500, 26);
      const summaryLines = wrapLines(ctx, summary, SIZE - margin * 2);
      const summaryY = cardY + cardH + 52;
      if (summaryY < qrY - 24) {
        ctx.fillText(summaryLines[0] ?? "", brandX, summaryY);
      }
    }

    // QR card
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, qrX, qrY, qrSize, qrSize, 24);
    ctx.fill();
    if (qrCanvas) {
      ctx.drawImage(
        qrCanvas,
        qrX + qrPad,
        qrY + qrPad,
        qrSize - qrPad * 2,
        qrSize - qrPad * 2,
      );
    }

    // QR caption
    const captionX = isAr ? qrX + qrSize + 28 : qrX - 28;
    ctx.textAlign = isAr ? "right" : "left";
    ctx.direction = isAr ? "rtl" : "ltr";
    ctx.fillStyle = CREAM;
    ctx.font = font(700, 30);
    ctx.fillText(
      isAr ? "امسح الرمز لفتح بطاقة الموقع" : "Scan to open the site card",
      captionX,
      qrY + 86,
    );
    ctx.fillStyle = "#A9DDBD";
    ctx.font = font(700, 30);
    ctx.fillText(campaign.id, captionX, qrY + 132);
    ctx.fillStyle = "rgba(246,242,232,0.5)";
    ctx.font = font(500, 21);
    ctx.fillText(
      isAr ? "حملتي — منصة ولاية سكيكدة" : "Hamlati — Skikda Wilaya Platform",
      captionX,
      qrY + 176,
    );

    // Footer accent
    ctx.fillStyle = "#8FD3A8";
    ctx.fillRect(isAr ? left : right - 220, SIZE - 40, 220, 8);
    setReady(true);
  }, [campaign, lang, muniName, species, totalTrees]);

  useEffect(() => {
    setReady(false);
    const frame = requestAnimationFrame(() => {
      // One more frame guarantees the hidden QR canvas has painted.
      requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [draw]);

  const toBlob = () =>
    new Promise<Blob | null>((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(null);
        return;
      }
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });

  const filename = `hamalati-${campaign.id}.png`;

  const download = useCallback(async () => {
    const blob = await toBlob();
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    return blob;
  }, [filename]);

  const handleDownload = async () => {
    if (busy) return;
    setBusy("download");
    try {
      const blob = await download();
      if (blob) {
        notify(
          "تم تحميل بطاقة الإعلان بدقة 1080×1080.",
          "Announcement card downloaded at 1080×1080.",
        );
      }
    } finally {
      setBusy(null);
    }
  };

  const handleShare = async () => {
    if (busy) return;
    setBusy("share");
    try {
      const blob = await toBlob();
      if (!blob) return;
      const file = new File([blob], filename, { type: "image/png" });
      const shareText = t(
        `حملة ${campaign.nameAr} — ${muniName}. شاركنا تشجير ولاية سكيكدة!`,
        `${campaign.nameEn} — ${muniName}. Join Skikda's planting movement!`,
      );
      const canShareFiles =
        typeof navigator !== "undefined" &&
        !!navigator.canShare?.({ files: [file] });
      if (canShareFiles && navigator.share) {
        await navigator.share({ files: [file], title: campaign.nameAr, text: shareText });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: lang === "ar" ? campaign.nameAr : campaign.nameEn,
          text: shareText,
          url: qrDeepLink(campaign.id),
        });
        return;
      }
      await download();
      notify(
        "المشاركة غير مدعومة على هذا الجهاز — تم تحميل الصورة بدلاً من ذلك.",
        "Sharing is not supported on this device — the image was downloaded instead.",
        "info",
      );
    } catch (error) {
      if ((error as { name?: string })?.name !== "AbortError") {
        notify(
          "تعذّرت المشاركة. جرّب تحميل الصورة.",
          "Could not share. Try downloading the image.",
          "error",
        );
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal
      open
      onClose={onClose ?? closeModal}
      title={t("مشاركة إعلان الحملة", "Share campaign card")}
      subtitle={t(
        "بطاقة مربعة بدقة 1080×1080 جاهزة لفيسبوك وإنستغرام وتيليغرام.",
        "A 1080×1080 square card ready for Facebook, Instagram and Telegram.",
      )}
      icon={<Sparkles className="size-5" />}
      size="md"
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-forest shadow-inner">
          <canvas
            ref={canvasRef}
            width={SIZE}
            height={SIZE}
            className="block h-auto w-full"
            aria-label={t("معاينة بطاقة الإعلان", "Announcement card preview")}
          />
          {!ready && (
            <div className="absolute inset-0 grid place-items-center bg-forest/60 text-mint">
              <Loader2 className="size-7 animate-spin" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!ready || busy !== null}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
          >
            {busy === "download" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            {t("تحميل الصورة", "Download image")}
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={!ready || busy !== null}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-brand/25 bg-mint-soft px-4 py-2.5 text-[11.5px] font-bold text-brand-dark transition hover:bg-mint-soft/70 disabled:opacity-60"
          >
            {busy === "share" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Share2 className="size-4" />
            )}
            {t("مشاركة مباشرة", "Share")}
          </button>
        </div>
        <p className="flex items-center gap-1.5 text-[9px] text-charcoal/40">
          <ImageDown className="size-3.5 shrink-0" />
          {t(
            "تُنشأ الصورة محلياً على جهازك بدقة عالية ولا تُرسل إلى أي خادم.",
            "The poster is generated locally on your device at full resolution — nothing is uploaded.",
          )}
        </p>
      </div>

      {/* Hidden hi-res QR used only for canvas composition. */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: -9999,
          top: 0,
          opacity: 0,
          pointerEvents: "none",
        }}
      >
        <QRCodeCanvas
          id={QR_DOM_ID}
          value={qrDeepLink(campaign.id)}
          size={512}
          marginSize={2}
          bgColor="#FFFFFF"
          fgColor={FOREST_DARK}
          level="M"
        />
      </div>
    </Modal>
  );
}
