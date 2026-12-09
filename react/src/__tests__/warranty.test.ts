import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  countWarrantyExpiring,
  isWarrantyExpiringWithinDays,
} from '../components/assets/warranty';
import { useAssetsData, DEFAULT_FILTERS } from '../components/assets/useAssetsData';
import { useDashboardData } from '../components/dashboard/useDashboardData';

const NOW = new Date('2026-01-20T10:00:00Z');

describe('isWarrantyExpiringWithinDays', () => {
  it('includes today and today + 30 days', () => {
    expect(isWarrantyExpiringWithinDays('2026-01-20', 30, NOW)).toBe(true);
    expect(isWarrantyExpiringWithinDays('2026-02-19', 30, NOW)).toBe(true);
  });

  it('excludes day 31, past dates and missing or invalid dates', () => {
    expect(isWarrantyExpiringWithinDays('2026-02-20', 30, NOW)).toBe(false);
    expect(isWarrantyExpiringWithinDays('2026-01-19', 30, NOW)).toBe(false);
    expect(isWarrantyExpiringWithinDays(undefined, 30, NOW)).toBe(false);
    expect(isWarrantyExpiringWithinDays('nope', 30, NOW)).toBe(false);
  });

  it('counts details in the window', () => {
    expect(
      countWarrantyExpiring(
        {
          a: { warrantyEndsAt: '2026-02-09' },
          b: { warrantyEndsAt: '2025-06-14' },
          c: {},
        },
        NOW,
      ),
    ).toBe(1);
  });
});

describe('warranty expiring in hooks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('adds the Warranty expiring KPI and keeps the existing tiles', () => {
    const { result } = renderHook(() => useDashboardData());
    const ids = result.current.kpis.map((k) => k.id);
    expect(ids).toEqual(['open', 'sla', 'aging', 'handovers', 'warranty']);
    const tile = result.current.kpis.find((k) => k.id === 'warranty');
    expect(tile?.label).toBe('Warranty expiring');
    expect(tile?.value).toBe(1);
  });

  it('filters assets by warrantyExpiring and counts them', () => {
    const open = { ...DEFAULT_FILTERS, status: [], type: [] };
    const { result } = renderHook(() =>
      useAssetsData({ ...open, warrantyExpiring: true }),
    );
    expect(result.current.counts.warrantyExpiring).toBe(1);
    expect(result.current.filtered.map((a) => a.id)).toEqual(['A-00188']);
    const off = renderHook(() => useAssetsData(open));
    expect(off.result.current.filteredCount).toBe(off.result.current.total);
  });
});
