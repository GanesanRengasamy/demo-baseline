import assetDetailFixture from '../../data/assetDetail.json';

export const WARRANTY_WINDOW_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function utcDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

/** True when `warrantyEndsAt` (YYYY-MM-DD) is between today and today + 30 days, inclusive. */
export function isWarrantyExpiringSoon(
  warrantyEndsAt: string | undefined,
  now: Date = new Date(),
): boolean {
  if (!warrantyEndsAt || !/^\d{4}-\d{2}-\d{2}/.test(warrantyEndsAt)) return false;
  const [y, m, d] = warrantyEndsAt.slice(0, 10).split('-').map(Number);
  const ends = Date.UTC(y, m - 1, d);
  if (Number.isNaN(ends)) return false;
  const diffDays = Math.round((ends - utcDay(now)) / MS_PER_DAY);
  return diffDays >= 0 && diffDays <= WARRANTY_WINDOW_DAYS;
}

const details = (assetDetailFixture as unknown as {
  details: Record<string, { warrantyEndsAt?: string }>;
}).details;

/** Format an ISO date as `YYYY-MM-DD` (shared date formatter). */
export function formatDate(iso: string): string {
  if (!iso) return '';
  return iso.length >= 10 ? iso.slice(0, 10) : iso;
}

export function getWarrantyEndsAt(assetId: string): string | undefined {
  return details[assetId]?.warrantyEndsAt;
}

export function isAssetWarrantyExpiring(assetId: string, now?: Date): boolean {
  return isWarrantyExpiringSoon(getWarrantyEndsAt(assetId), now);
}
