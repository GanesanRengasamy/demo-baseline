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

  it('applies the default Laptop / Monitor filters with no status filter', () => {
    const { result } = renderHook(() => useAssetsData(DEFAULT_FILTERS));
    expect(result.current.filteredCount).toBeGreaterThan(0);
    for (const row of result.current.filtered) {
      expect(['Laptop', 'Monitor']).toContain(row.type);
    }
  });

  it('shows only InRepair assets when InRepair is selected from DEFAULT_FILTERS', () => {
    const { result } = renderHook(() =>
      useAssetsData({ ...DEFAULT_FILTERS, status: ['InRepair'] }),
    );
    expect(result.current.filteredCount).toBeGreaterThan(0);
    expect(result.current.filtered.every((r) => r.status === 'InRepair')).toBe(
      true,
    );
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
