"use client";

import { useApp } from "@/lib/store";
import type { Campaign, SpeciesCount } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Compact per-species breakdown badges, e.g. "صنوبر حلبي (40) • زيتون (24)".
 * Falls back to the legacy single-species fields for older campaigns.
 */
export default function SpeciesBadges({
  campaign,
  max = 4,
  className,
}: {
  campaign: Campaign;
  max?: number;
  className?: string;
}) {
  const { lang } = useApp();

  const list: SpeciesCount[] =
    campaign.speciesList && campaign.speciesList.length > 0
      ? campaign.speciesList
      : [
          {
            speciesAr: campaign.speciesAr,
            speciesEn: campaign.speciesEn,
            count: campaign.target,
          },
        ];

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {list.slice(0, max).map((row, index) => (
        <span
          key={`${row.speciesAr}-${index}`}
          className="rounded-full bg-mint-soft px-2.5 py-1 text-[9.5px] font-bold text-brand"
        >
          {(lang === "ar" ? row.speciesAr : row.speciesEn) || "—"} ({row.count})
        </span>
      ))}
      {list.length > max && (
        <span className="rounded-full border border-line bg-white px-2.5 py-1 text-[9.5px] font-bold text-charcoal/45">
          +{list.length - max}
        </span>
      )}
    </div>
  );
}
