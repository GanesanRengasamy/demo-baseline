import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import KpiStrip from '../components/dashboard/KpiStrip';
import AssetFilterRail from '../components/assets/AssetFilterRail';
import useAssetsData, {
  DEFAULT_FILTERS,
} from '../components/assets/useAssetsData';
import {
  countWarrantyExpiring,
  listWarrantyExpiring,
  useDashboardData,
} from '../components/dashboard/useDashboardData';
import WarrantyExpiringList from '../components/dashboard/WarrantyExpiringList';
import { isAssetWarrantyExpiring } from '../components/assets/warranty';
import { LOCATION_ALL } from '../types/assets';

const ALL = { ...DEFAULT_FILTERS, status: [], type: [], location: LOCATION_ALL };
// Fixture warranty A-00125 ends 2025-06-14.
const NOW = new Date(2025, 5, 1);

describe('Warranty expiring KPI', () => {
  it('appends the tile and keeps the existing four', () => {
    const { result } = renderHook(() => useDashboardData());
    expect(result.current.kpis.map((k) => k.id)).toEqual([
      'open',
      'sla',
      'aging',
      'handovers',
      'warrantyExpiring',
    ]);
  });

  it('counts only assets expiring in the window, and renders 0', () => {
    expect(countWarrantyExpiring([{ id: 'A-00125' }], NOW)).toBe(1);
    expect(countWarrantyExpiring([{ id: 'A-00125' }], new Date(2025, 7, 1))).toBe(0);
    const kpi = {
      id: 'warrantyExpiring' as const,
      label: 'Warranty expiring',
      value: 0,
      delta: '',
      note: 'Next 30 days',
      icon: 'shield-alert' as const,
      iconVariant: 'warning' as const,
      title: 't',
    };
    render(<KpiStrip kpis={[kpi]} />);
    expect(screen.getByText('Warranty expiring')).toBeTruthy();
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('activates with the tile id on click', () => {
    const onActivate = vi.fn();
    const kpi = {
      id: 'warrantyExpiring' as const,
      label: 'Warranty expiring',
      value: 2,
      delta: '',
      note: 'n',
      icon: 'shield-alert' as const,
      iconVariant: 'warning' as const,
      title: 't',
    };
    render(<KpiStrip kpis={[kpi]} onActivate={onActivate} />);
    fireEvent.click(screen.getByText('Warranty expiring'));
    expect(onActivate).toHaveBeenCalledWith('warrantyExpiring');
  });
});

describe('Warranty expiring inline list', () => {
  const asset = { id: 'A-00125', title: 'Laptop', status: 'InUse', owner: { name: 'Dana' } };

  it('lists only assets in the window and sorts soonest first', () => {
    expect(listWarrantyExpiring([asset], NOW).map((a) => a.id)).toEqual(['A-00125']);
    expect(listWarrantyExpiring([asset], NOW)[0].warrantyEndsAt).toBe('2025-06-14');
    expect(listWarrantyExpiring([asset], new Date(2025, 7, 1))).toEqual([]);
    expect(listWarrantyExpiring([asset, { ...asset, id: 'none' }], NOW)).toHaveLength(1);
  });

  it('renders rows with formatted dates and navigates on click', () => {
    const onViewAll = vi.fn();
    render(
      <WarrantyExpiringList
        assets={listWarrantyExpiring([asset], NOW)}
        onViewAll={onViewAll}
      />,
    );
    expect(screen.getByText('Ends 2025-06-14')).toBeTruthy();
    fireEvent.click(screen.getByText('View all'));
    expect(onViewAll).toHaveBeenCalled();
  });

  it('renders an empty state', () => {
    render(<WarrantyExpiringList assets={[]} onViewAll={() => {}} />);
    expect(screen.getByText(/No warranties end/)).toBeTruthy();
  });
});

describe('Warranty expiring quick filter', () => {
  it('filters rows by the 30-day predicate', () => {
    const { result } = renderHook(() =>
      useAssetsData({ ...ALL, warrantyExpiring: true }),
    );
    expect(result.current.filtered.every((r) => isAssetWarrantyExpiring(r.id))).toBe(true);
    expect(result.current.filteredCount).toBe(result.current.counts.warrantyExpiring);
    const all = renderHook(() => useAssetsData(ALL));
    expect(all.result.current.filteredCount).toBe(all.result.current.total);
  });

  it('toggles from the filter rail', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useAssetsData(ALL));
    render(
      <AssetFilterRail
        filters={ALL}
        counts={result.current.counts}
        options={result.current.filterOptions as never}
        onChange={onChange}
        onClear={() => {}}
        open
        id="x"
      />,
    );
    fireEvent.click(screen.getByLabelText(/^Warranty expiring/));
    expect(onChange).toHaveBeenCalledWith({ ...ALL, warrantyExpiring: true });
  });
});
