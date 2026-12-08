import { renderHook, render, screen, fireEvent } from '@testing-library/react';
import { createElement } from 'react';
import { useAssetsData, DEFAULT_FILTERS } from '../components/assets/useAssetsData';
import AssetFilterRail from '../components/assets/AssetFilterRail';
import { LOCATION_ALL } from '../types/assets';

const ALL = { status: [], type: [], location: LOCATION_ALL, aging: false } as const;

describe('useAssetsData', () => {
  it('counts every asset once per status', () => {
    const { result } = renderHook(() => useAssetsData({ ...ALL, status: [], type: [] }));
    const sum = Object.values(result.current.counts.status).reduce((a, b) => a + b, 0);
    expect(sum).toBe(result.current.total);
  });

  it('applies the default Laptop / Monitor filters with all statuses shown', () => {
    const { result } = renderHook(() => useAssetsData(DEFAULT_FILTERS));
    expect(result.current.filteredCount).toBeGreaterThan(0);
    for (const row of result.current.filtered) {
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

  it('selecting "In repair" in AssetFilterRail filters to only InRepair assets', () => {
    const { result } = renderHook(() => useAssetsData(DEFAULT_FILTERS));
    let latestFilters = DEFAULT_FILTERS;
    const onChange = (next: typeof DEFAULT_FILTERS) => {
      latestFilters = next;
    };

    render(
      createElement(AssetFilterRail, {
        filters: DEFAULT_FILTERS,
        counts: result.current.counts,
        options: result.current.filterOptions,
        onChange,
        onClear: () => {},
        open: true,
      }),
    );

    const inRepairCheckbox = screen.getByRole('checkbox', { name: /In repair/i });
    expect((inRepairCheckbox as HTMLInputElement).checked).toBe(false);
    fireEvent.click(inRepairCheckbox);

    expect(latestFilters.status).toEqual(['InRepair']);
    const { result: filteredResult } = renderHook(() => useAssetsData(latestFilters));
    expect(filteredResult.current.filteredCount).toBeGreaterThan(0);
    expect(filteredResult.current.filtered.every((r) => r.status === 'InRepair')).toBe(true);
  });
});
