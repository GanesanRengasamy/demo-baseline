import detailFixture from '../../data/assetDetail.json';

export const WARRANTY_WINDOW_DAYS = 30;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const DETAILS = (detailFixture as { details?: Record<string, { warrantyEndsAt?: string }> })
  .details ?? {};

/** The asset's `warrantyEndsAt` ISO date, or null when it has none. */
export function getWarrantyEndsAt(assetId: string): string | null {
  return DETAILS[assetId]?.warrantyEndsAt ?? null;
}

function utcDay(date: Date): number {
  return Math.floor(date.getTime() / MS_PER_DAY);
}

/** True when the date falls between today and today + 30 days (UTC, inclusive). */
export function isWarrantyExpiringSoon(
  warrantyEndsAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!warrantyEndsAt) return false;
  const ends = new Date(warrantyEndsAt);
  if (Number.isNaN(ends.getTime())) return false;
  const diff = utcDay(ends) - utcDay(now);
  return diff >= 0 && diff <= WARRANTY_WINDOW_DAYS;
}

export function isAssetWarrantyExpiring(
  assetId: string,
  now: Date = new Date(),
): boolean {
  return isWarrantyExpiringSoon(getWarrantyEndsAt(assetId), now);
}
