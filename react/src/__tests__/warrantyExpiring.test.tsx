import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import KpiStrip from '../components/dashboard/KpiStrip';
import AssetFilterRail from '../components/assets/AssetFilterRail';
import useDashboardData, {
  countWarrantyExpiring,
} from '../components/dashboard/useDashboardData';
import {
  DEFAULT_FILTERS,
  useAssetsData,
} from '../components/assets/useAssetsData';
import { isAssetWarrantyExpiring } from '../components/assets/warranty';
import assetsFixture from '../data/assets.json';
import type { AssetsFixture } from '../types/assets';
import type { Kpi } from '../types/dashboard';

// A-00125 warrants until 2025-06-14, so this date puts it in the window.
const NOW = new Date('2025-06-01T12:00:00Z');
const ALL = { ...DEFAULT_FILTERS, status: [], type: [] };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('Dashboard KPI tile', () => {
  it('appends "Warranty expiring" after the four existing tiles', () => {
    const { result } = renderHook(() => useDashboardData());
    expect(result.current.kpis.map((k) => k.id)).toEqual([
      'open',
      'sla',
      'aging',
      'handovers',
      'warranty_expiring',
    ]);
    const tile = result.current.kpis[4];
    expect(tile.label).toBe('Warranty expiring');
    expect(tile.value).toBe(
      countWarrantyExpiring(assetsFixture as unknown as AssetsFixture, NOW),
    );
    expect(tile.value).toBeGreaterThan(0);
  });

  it('counts 0 when nothing expires in the window', () => {
    const far = new Date('2000-01-01T00:00:00Z');
    expect(
      countWarrantyExpiring(assetsFixture as unknown as AssetsFixture, far),
    ).toBe(0);
  });

  it('renders a 0 value and activates only the warranty tile', () => {
    const base = { delta: '', note: '', icon: 'inbox', iconVariant: 'info', title: '' } as const;
    const kpis: Kpi[] = [
      { ...base, id: 'open', label: 'Open', value: 3 },
      { ...base, id: 'warranty_expiring', label: 'Warranty expiring', value: 0 },
    ];
    const onActivate = vi.fn();
    const { container } = render(<KpiStrip kpis={kpis} onActivate={onActivate} />);

    const warranty = container.querySelector('[data-kpi="warranty_expiring"]')!;
    expect(warranty.querySelector('.kpi-card__value')).toHaveTextContent('0');

    fireEvent.click(container.querySelector('[data-kpi="open"]')!);
    expect(onActivate).not.toHaveBeenCalled();

    fireEvent.click(warranty);
    fireEvent.keyDown(warranty, { key: 'Enter' });
    expect(onActivate).toHaveBeenCalledTimes(2);
    expect(onActivate).toHaveBeenCalledWith('warranty_expiring');
  });
});

describe('Assets quick filter', () => {
  it('shows only assets expiring within 30 days and keeps other filters', () => {
    const off = renderHook(() => useAssetsData(ALL)).result.current;
    const on = renderHook(() =>
      useAssetsData({ ...ALL, warrantyExpiring: true }),
    ).result.current;
    expect(on.filteredCount).toBe(off.counts.warrantyExpiring);
    expect(on.filteredCount).toBeGreaterThan(0);
    expect(on.filteredCount).toBeLessThan(off.filteredCount);
    expect(on.filtered.every((r) => isAssetWarrantyExpiring(r.id, NOW))).toBe(true);

    const withSearch = renderHook(() =>
      useAssetsData({ ...ALL, warrantyExpiring: true }, 'zzz-no-match'),
    ).result.current;
    expect(withSearch.filteredCount).toBe(0);
  });

  it('renders the toggle and reports changes', () => {
    const { result } = renderHook(() => useAssetsData(ALL));
    const onChange = vi.fn();
    render(
      <AssetFilterRail
        filters={ALL}
        counts={result.current.counts}
        options={result.current.filterOptions}
        onChange={onChange}
        onClear={() => undefined}
        open
      />,
    );
    fireEvent.click(screen.getByLabelText(/^Warranty expiring/));
    expect(onChange).toHaveBeenCalledWith({ ...ALL, warrantyExpiring: true });
  });
});
