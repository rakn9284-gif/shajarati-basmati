import type { Activity, Campaign, Tree } from "./types";
import { daysSince } from "./utils";

/** Colour state of the smart watering countdown. */
export type WaterTone = "good" | "soon" | "urgent";

export interface SiteWateringState {
  /** Most recent watering date (YYYY-MM-DD), or null when never recorded. */
  lastWatered: string | null;
  /** Whole days since the last watering. */
  daysElapsed: number;
  /** Days remaining before the configured interval ends (negative = late). */
  daysLeft: number;
  interval: number;
  tone: WaterTone;
}

/**
 * The campaign table has no watering column, so the site's last watering is
 * derived from its trees and from care-timeline entries that reference the
 * campaign code (the water button writes the code into the note).
 */
export function lastWateredForSite(
  campaign: Campaign,
  siteTrees: Tree[],
  activities: Activity[],
): string | null {
  const candidates: string[] = [];

  siteTrees.forEach((tree) => {
    if (tree.lastWatered) candidates.push(tree.lastWatered);
  });

  activities.forEach((activity) => {
    if (activity.type !== "water") return;
    const mentionsSite =
      activity.textAr.includes(campaign.id) ||
      activity.textEn.includes(campaign.id);
    if (!mentionsSite) return;
    candidates.push(activity.at.slice(0, 10));
  });

  const valid = candidates
    .filter((value) => !!value && !Number.isNaN(new Date(value).getTime()))
    .map((value) => value.slice(0, 10))
    .sort();

  return valid.length > 0 ? valid[valid.length - 1] : null;
}

export function siteWateringState(
  lastWatered: string | null,
  interval = 6,
): SiteWateringState {
  if (!lastWatered) {
    return {
      lastWatered: null,
      daysElapsed: 0,
      daysLeft: -1,
      interval,
      tone: "urgent",
    };
  }
  const daysElapsed = daysSince(lastWatered);
  const daysLeft = interval - daysElapsed;
  const tone: WaterTone =
    daysLeft > 2 ? "good" : daysLeft >= 0 ? "soon" : "urgent";
  return { lastWatered, daysElapsed, daysLeft, interval, tone };
}

export const WATER_COLORS: Record<WaterTone, string> = {
  good: "#165127",
  soon: "#B45A12",
  urgent: "#B03636",
};
