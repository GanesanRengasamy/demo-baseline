import { renderHook } from '@testing-library/react';
import { useAssetsData, DEFAULT_FILTERS } from '../components/assets/useAssetsData';
import { LOCATION_ALL } from '../types/assets';
import type { Asset } from '../types/assets';
import { assetsToCsv } from '../components/assets/exportAssetsCsv';

const ALL = { status: [], type: [], location: LOCATION_ALL, aging: false } as const;

describe('useAssetsData', () => {
  it('counts every asset once per status', () => {
    const { result } = renderHook(() => useAssetsData({ ...ALL, status: [], type: [] }));
    const sum = Object.values(result.current.counts.status).reduce((a, b) => a + b, 0);
    expect(sum).toBe(result.current.total);
  });

  it('applies the default In use / Available and Laptop / Monitor filters', () => {
    const { result } = renderHook(() => useAssetsData(DEFAULT_FILTERS));
    expect(result.current.filteredCount).toBeGreaterThan(0);
    for (const row of result.current.filtered) {
      expect(['InUse', 'Available']).toContain(row.status);
      expect(['Laptop', 'Monitor']).toContain(row.type);
    }
  });

  it('filters by a single status', () => {
    const { result } = renderHook(() => useAssetsData({ ...ALL, status: ['InRepair'], type: [] }));
    expect(result.current.filteredCount).toBe(result.current.counts.status.InRepair);
  });

  it('filters by location', () => {
    const { result } = renderHook(() => useAssetsData({ ...ALL, status: [], type: [], location: 'Remote' }));
    expect(result.current.filteredCount).toBeGreaterThan(0);
    expect(result.current.filtered.every((r) => r.location === 'Remote')).toBe(true);
  });

  it('searches without regard to case', () => {
    const upper = renderHook(() => useAssetsData({ ...ALL, status: [], type: [] }, 'MACBOOK')).result.current;
    const lower = renderHook(() => useAssetsData({ ...ALL, status: [], type: [] }, 'macbook')).result.current;
    expect(upper.filteredCount).toBeGreaterThan(0);
    expect(lower.filteredCount).toBe(upper.filteredCount);
  });
});

describe('assetsToCsv', () => {
  const base = {
    id: 'a1',
    title: 'Laptop, "Pro"',
    type: 'Laptop',
    status: 'InUse',
    owner: { name: 'Zoë Smith', initials: 'ZS' },
    location: 'HQ',
    purchased: '2023-07-21',
  } as unknown as Asset;

  it('returns only the header row for empty input', () => {
    expect(assetsToCsv([])).toBe('Asset,Type,Status,Owner,Location,Purchased');
  });

  it('maps status label, owner name and escapes commas and quotes', () => {
    const lines = assetsToCsv([base]).split('\r\n');
    expect(lines[1]).toBe('"Laptop, ""Pro""",Laptop,Allocated,Zoë Smith,HQ,2023-07-21');
  });

  it('escapes newlines and keeps row order', () => {
    const second = { ...base, title: 'A\nB', status: 'InRepair' } as Asset;
    const csv = assetsToCsv([second, base]);
    expect(csv).toContain('"A\nB",Laptop,In repair');
    expect(csv.indexOf('A\nB')).toBeLessThan(csv.indexOf('Pro'));
  });
});
