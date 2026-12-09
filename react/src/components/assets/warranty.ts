import assetDetailFixture from '../../data/assetDetail.json';
import type { AssetDetailFixture } from '../../types/assets';

export const WARRANTY_WINDOW_DAYS = 30;

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const DETAILS = (assetDetailFixture as AssetDetailFixture).details ?? {};

/** The `warrantyEndsAt` ISO date (YYYY-MM-DD) for an asset, or `null`. */
export function getWarrantyEndsAt(assetId: string): string | null {
  return DETAILS[assetId as keyof typeof DETAILS]?.warrantyEndsAt ?? null;
}

function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * True when `warrantyEndsAt` falls between today and today + 30 days,
 * both ends inclusive, compared as UTC calendar days.
 */
export function isWarrantyExpiringSoon(
  warrantyEndsAt: string | null | undefined,
  now: Date,
): boolean {
  if (!warrantyEndsAt || Number.isNaN(Date.parse(warrantyEndsAt))) return false;
  const today = utcDay(now);
  const windowEnd = utcDay(
    new Date(now.getTime() + WARRANTY_WINDOW_DAYS * MS_PER_DAY),
  );
  const endDay = warrantyEndsAt.slice(0, 10);
  return endDay >= today && endDay <= windowEnd;
}

export function isAssetWarrantyExpiring(assetId: string, now: Date): boolean {
  return isWarrantyExpiringSoon(getWarrantyEndsAt(assetId), now);
}
