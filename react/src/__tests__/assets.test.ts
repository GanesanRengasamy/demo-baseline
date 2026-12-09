import { renderHook, render, screen, fireEvent } from '@testing-library/react';
import { createElement, useState } from 'react';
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

  it('filters to only InRepair assets when In repair is selected alone in AssetFilterRail', () => {
    function Harness() {
      const [filters, setFilters] = useState(DEFAULT_FILTERS);
      const data = useAssetsData(filters);
      return createElement(
        'div',
        null,
        createElement(AssetFilterRail, {
          filters,
          counts: data.counts,
          options: data.filterOptions,
          onChange: setFilters,
          onClear: () =>
            setFilters({ status: [], type: [], location: LOCATION_ALL, aging: false }),
          open: true,
        }),
        createElement('span', { 'data-testid': 'count' }, data.filteredCount),
        createElement(
          'span',
          { 'data-testid': 'statuses' },
          Array.from(new Set(data.filtered.map((r) => r.status))).join(','),
        ),
      );
    }

    render(createElement(Harness));
    fireEvent.click(screen.getByLabelText(/^In use/i));
    fireEvent.click(screen.getByLabelText(/^Available/i));
    fireEvent.click(screen.getByLabelText(/^In repair/i));

    expect(Number(screen.getByTestId('count').textContent)).toBeGreaterThan(0);
    expect(screen.getByTestId('statuses').textContent).toBe('InRepair');
  });
});
