const MS_PER_DAY = 24 * 60 * 60 * 1000;
const WARRANTY_WINDOW_DAYS = 30;

function startOfUtcDay(d: Date): number {
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * True when the ISO date falls between today and today + `days`
 * (inclusive), compared as UTC calendar days. Missing or invalid
 * dates are never expiring.
 */
export function isWarrantyExpiringWithinDays(
  warrantyEndsAt: string | undefined | null,
  days: number = WARRANTY_WINDOW_DAYS,
  now: Date = new Date(),
): boolean {
  if (!warrantyEndsAt) return false;
  const ends = new Date(warrantyEndsAt);
  if (Number.isNaN(ends.getTime())) return false;
  const diff = (startOfUtcDay(ends) - startOfUtcDay(now)) / MS_PER_DAY;
  return diff >= 0 && diff <= days;
}

export function countWarrantyExpiring(
  details: Record<string, { warrantyEndsAt?: string } | undefined>,
  now: Date = new Date(),
): number {
  return Object.values(details).filter((d) =>
    isWarrantyExpiringWithinDays(d?.warrantyEndsAt, WARRANTY_WINDOW_DAYS, now),
  ).length;
}
