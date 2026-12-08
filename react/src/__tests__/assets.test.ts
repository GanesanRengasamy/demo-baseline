import { renderHook } from '@testing-library/react';
import { useAssetsData, DEFAULT_FILTERS } from '../components/assets/useAssetsData';
import { LOCATION_ALL } from '../types/assets';
import type { Asset } from '../types/assets';
import { assetsToCsv, sortAssets } from '../components/assets/exportAssetsCsv';

describe('assetsToCsv', () => {
  const base = {
    id: 'a1',
    title: 'MacBook Pro',
    sub: 'sub',
    icon: 'laptop',
    type: 'Laptop',
    status: 'InUse',
    owner: { name: 'Ada Lovelace', initials: 'AL' },
    location: 'HQ · Floor 3',
    purchased: '2023-04-05',
  } as Asset;

  it('returns only the header for an empty array', () => {
    expect(assetsToCsv([])).toBe('Asset,Type,Status,Owner,Location,Purchased');
  });

  it('maps status label, owner name and date', () => {
    const lines = assetsToCsv([
      base,
      { ...base, status: 'InRepair' },
      { ...base, status: 'Available' },
    ]).split('\r\n');
    expect(lines[1]).toBe('MacBook Pro,Laptop,Allocated,Ada Lovelace,HQ · Floor 3,2023-04-05');
    expect(lines[2]).toContain(',In repair,');
    expect(lines[3]).toContain(',Available,');
  });

  it('escapes commas, quotes and newlines per RFC 4180', () => {
    const csv = assetsToCsv([{ ...base, title: 'A, "B"', location: 'x\ny' }]);
    expect(csv).toContain('"A, ""B""",Laptop');
    expect(csv).toContain('"x\ny"');
  });
});

describe('sortAssets', () => {
  it('sorts by field and direction without mutating input', () => {
    const rows = [{ location: 'B' }, { location: 'A' }] as Asset[];
    const asc = sortAssets(rows, [{ field: 'location', direction: 'Ascending' }]);
    const desc = sortAssets(rows, [{ field: 'location', direction: 'Descending' }]);
    expect(asc.map((r) => r.location)).toEqual(['A', 'B']);
    expect(desc.map((r) => r.location)).toEqual(['B', 'A']);
    expect(rows[0].location).toBe('B');
  });
});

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
