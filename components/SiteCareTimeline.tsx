"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  Camera,
  Droplets,
  History,
  Sprout,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { formatDate, relativeTime } from "@/lib/utils";
import type { Campaign, Tree } from "@/lib/types";

type TimelineKind = "water" | "plant" | "issue" | "photo" | "note";

interface TimelineEntry {
  id: string;
  at: string;
  kind: TimelineKind;
  textAr: string;
  textEn: string;
  actor?: string;
  image?: string;
}

const KIND_META: Record<
  TimelineKind,
  { icon: typeof Droplets; className: string }
> = {
  water: { icon: Droplets, className: "bg-[#E3F1F8] text-[#1D6E9C]" },
  plant: { icon: Sprout, className: "bg-mint-soft text-brand" },
  issue: { icon: AlertTriangle, className: "bg-[#FDEEE2] text-[#B45A12]" },
  photo: { icon: Camera, className: "bg-[#EFEAF9] text-[#6B4FA8]" },
  note: { icon: History, className: "bg-sand text-charcoal/60" },
};

/** Chronological care feed: waterings, field reports, notes and photos. */
export default function SiteCareTimeline({
  campaign,
  siteTrees,
}: {
  campaign: Campaign;
  siteTrees: Tree[];
}) {
  const { t, lang, activities, sitePhotos } = useApp();

  const entries = useMemo<TimelineEntry[]>(() => {
    const treeIds = new Set(siteTrees.map((tree) => tree.id));

    const fromActivities: TimelineEntry[] = activities
      .filter((activity) => {
        if (activity.type === "campaign") {
          const isPhotoLog =
            activity.textAr.includes("صورة ميدانية") ||
            activity.textEn.includes("field photo");
          if (isPhotoLog) return false;
        }
        if (activity.treeId && treeIds.has(activity.treeId)) return true;
        return (
          activity.textAr.includes(campaign.id) ||
          activity.textEn.includes(campaign.id)
        );
      })
      .map((activity) => ({
        id: activity.id,
        at: activity.at,
        kind:
          activity.type === "water"
            ? "water"
            : activity.type === "issue"
              ? "issue"
              : activity.type === "plant"
                ? "plant"
                : "note",
        textAr: activity.textAr,
        textEn: activity.textEn,
        actor: activity.actor || undefined,
      }));

    const fromPhotos: TimelineEntry[] = sitePhotos
      .filter((photo) => photo.campaignId === campaign.id)
      .map((photo) => ({
        id: photo.id,
        at: photo.at,
        kind: "photo",
        textAr: photo.noteAr || "صورة ميدانية للموقع",
        textEn: photo.noteEn || "Field photo of the site",
        actor: photo.actor || undefined,
        image: photo.dataUrl,
      }));

    return [...fromPhotos, ...fromActivities]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 14);
  }, [activities, sitePhotos, campaign, siteTrees]);

  return (
    <section className="rounded-2xl border border-line/70 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-forest">
          <span className="grid size-7 place-items-center rounded-lg bg-mint-soft text-brand">
            <History className="size-4" />
          </span>
          {t("سجل الرعاية والتوثيق", "Care & documentation timeline")}
        </p>
        <span className="rounded-full bg-cream px-2 py-0.5 font-mono text-[9px] font-bold text-charcoal/50">
          {entries.length}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-cream/40 p-5 text-center">
          <History className="mx-auto size-5 text-charcoal/20" />
          <p className="mt-1.5 text-[10px] text-charcoal/45">
            {t(
              "لا توجد أحداث رعاية بعد. سجّل سقي أو أضف صورة للبدء.",
              "No care events yet. Log a watering or add a photo to start.",
            )}
          </p>
        </div>
      ) : (
        <ol className="mt-3 space-y-1">
          {entries.map((entry, index) => {
            const meta = KIND_META[entry.kind];
            const Icon = meta.icon;
            return (
              <li key={entry.id} className="flex gap-2.5">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full ${meta.className}`}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  {index < entries.length - 1 && (
                    <span className="my-0.5 h-full min-h-3 w-px bg-line" />
                  )}
                </div>
                <div className="min-w-0 flex-1 pb-2.5">
                  <p className="text-[10px] leading-snug text-charcoal/75">
                    {lang === "ar" ? entry.textAr : entry.textEn}
                  </p>
                  {entry.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.image}
                      alt={
                        lang === "ar"
                          ? entry.textAr || "صورة الموقع"
                          : entry.textEn || "Site photo"
                      }
                      className="mt-1.5 max-h-40 w-full rounded-xl object-cover"
                      loading="lazy"
                    />
                  )}
                  <p className="mt-0.5 text-[8.5px] text-charcoal/35">
                    {relativeTime(entry.at, lang)} · {formatDate(entry.at, lang)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
