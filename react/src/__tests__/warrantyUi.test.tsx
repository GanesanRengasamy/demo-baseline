import { renderHook, render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { useAssetsData, DEFAULT_FILTERS } from '../components/assets/useAssetsData';
import { useDashboardData } from '../components/dashboard/useDashboardData';
import KpiStrip from '../components/dashboard/KpiStrip';
import AssetFilterRail from '../components/assets/AssetFilterRail';
import { isAssetWarrantyExpiring } from '../components/assets/warranty';
import { LOCATION_ALL } from '../types/assets';

const NONE = { status: [], type: [], location: LOCATION_ALL, aging: false } as const;

describe('warranty expiring', () => {
  afterEach(() => vi.useRealTimers());

  it('filters the grid and counts match the dashboard tile', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-01T00:00:00Z')); // A-?? ends 2026-02-09
    const grid = renderHook(() =>
      useAssetsData({ ...NONE, warrantyExpiring: true }),
    ).result.current;
    expect(grid.filteredCount).toBeGreaterThan(0);
    for (const row of grid.filtered) {
      expect(isAssetWarrantyExpiring(row.id)).toBe(true);
    }
    const kpis = renderHook(() => useDashboardData()).result.current.kpis;
    const tile = kpis.find((k) => k.id === 'warranty_expiring');
    expect(tile?.label).toBe('Warranty expiring');
    expect(tile?.value).toBe(grid.filteredCount);
    expect(kpis.slice(0, 4).map((k) => k.id)).toEqual([
      'open',
      'sla',
      'aging',
      'handovers',
    ]);
  });

  it('shows 0 when nothing is expiring', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-01-01T00:00:00Z'));
    const kpis = renderHook(() => useDashboardData()).result.current.kpis;
    expect(kpis.find((k) => k.id === 'warranty_expiring')?.value).toBe(0);
  });

  it('activating the tile reports its id', () => {
    const onActivate = vi.fn();
    const kpis = renderHook(() => useDashboardData()).result.current.kpis;
    render(<KpiStrip kpis={kpis} onActivate={onActivate} />);
    fireEvent.click(screen.getByText('Warranty expiring'));
    expect(onActivate).toHaveBeenCalledWith('warranty_expiring');
  });

  it('the rail toggles the quick filter', () => {
    const onChange = vi.fn();
    const data = renderHook(() => useAssetsData(DEFAULT_FILTERS)).result.current;
    render(
      <AssetFilterRail
        filters={DEFAULT_FILTERS}
        counts={data.counts}
        options={data.filterOptions}
        onChange={onChange}
        onClear={() => undefined}
        open
      />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /Warranty expiring/ }));
    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULT_FILTERS,
      warrantyExpiring: true,
    });
  });
});
