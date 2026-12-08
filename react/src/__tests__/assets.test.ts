import { renderHook } from '@testing-library/react';
import { useAssetsData, DEFAULT_FILTERS } from '../components/assets/useAssetsData';
import { LOCATION_ALL } from '../types/assets';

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

  it('counts and filters Retired assets', () => {
    const { result } = renderHook(() => useAssetsData({ ...ALL, status: ['Retired'], type: [] }));
    expect(result.current.counts.status.Retired).toBeGreaterThan(0);
    expect(result.current.filteredCount).toBe(result.current.counts.status.Retired);
    expect(result.current.filtered.every((r) => r.status === 'Retired')).toBe(true);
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
