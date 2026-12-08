import { render, renderHook, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';
import { useDashboardData } from '../components/dashboard/useDashboardData';
import LastUpdated from '../components/dashboard/LastUpdated';
import Dashboard from '../pages/Dashboard';

// Syncfusion charts/grids need browser layout APIs jsdom lacks; stub the
// wrappers so the Dashboard integration render stays deterministic.
vi.mock('@syncfusion/ej2-react-charts', () => {
  const Stub = () => null;
  return {
    ChartComponent: Stub,
    SeriesCollectionDirective: Stub,
    SeriesDirective: Stub,
    AccumulationChartComponent: Stub,
    AccumulationSeriesCollectionDirective: Stub,
    AccumulationSeriesDirective: Stub,
    Inject: Stub,
    ColumnSeries: {},
    Category: {},
    Tooltip: {},
    PieSeries: {},
    AccumulationTooltip: {},
    AccumulationLegend: {},
  };
});

vi.mock('@syncfusion/ej2-react-grids', () => {
  const Stub = () => null;
  return {
    GridComponent: Stub,
    ColumnsDirective: Stub,
    ColumnDirective: Stub,
    Inject: Stub,
    Page: {},
    Sort: {},
    Filter: {},
    Toolbar: {},
  };
});

vi.mock('@syncfusion/ej2-react-buttons', () => {
  const Stub = () => null;
  return {
    ChipListComponent: Stub,
    ChipsDirective: Stub,
    ChipDirective: Stub,
  };
});

// Chart palette reads CSS tokens in an effect; the stub keeps the
// integration render free of act() warnings.
vi.mock('../components/dashboard/useChartPalette', () => ({
  useChartTokens: () => ({}),
}));

describe('formatDate', () => {
  it('formats a UTC ISO timestamp as day month year, 24-hour time, UTC', () => {
    expect(formatDate('2025-06-14T09:30:00.000Z')).toBe('14 Jun 2025, 09:30 UTC');
  });

  it('returns an unparseable input unchanged', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });

  it('returns an empty string unchanged', () => {
    expect(formatDate('')).toBe('');
  });
});

describe('useDashboardData loadedAt', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-06-14T09:30:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('captures the data-load timestamp on initial load', () => {
    const { result } = renderHook(() => useDashboardData(0));
    expect(result.current.loadedAt).toBe('2025-06-14T09:30:00.000Z');
  });

  it('keeps the same loadedAt across rerenders with the same refreshKey', () => {
    const { result, rerender } = renderHook(
      ({ refreshKey }) => useDashboardData(refreshKey),
      { initialProps: { refreshKey: 0 } },
    );
    const first = result.current.loadedAt;

    vi.setSystemTime(new Date('2025-06-14T10:15:00.000Z'));
    rerender({ refreshKey: 0 });

    expect(result.current.loadedAt).toBe(first);
  });

  it('returns the later loadedAt when refreshKey changes', () => {
    const { result, rerender } = renderHook(
      ({ refreshKey }) => useDashboardData(refreshKey),
      { initialProps: { refreshKey: 0 } },
    );

    vi.setSystemTime(new Date('2025-06-14T10:15:00.000Z'));
    rerender({ refreshKey: 1 });

    expect(result.current.loadedAt).toBe('2025-06-14T10:15:00.000Z');
  });

  it('leaves the KPI ids and derived values unchanged', () => {
    const { result, rerender } = renderHook(
      ({ refreshKey }) => useDashboardData(refreshKey),
      { initialProps: { refreshKey: 0 } },
    );
    const before = result.current.kpis.map((kpi) => ({ id: kpi.id, value: kpi.value }));
    expect(before.map((kpi) => kpi.id)).toEqual([
      'open',
      'sla',
      'aging',
      'handovers',
      'warrantyExpiring',
    ]);

    vi.setSystemTime(new Date('2025-06-14T10:15:00.000Z'));
    rerender({ refreshKey: 1 });

    expect(result.current.kpis.map((kpi) => ({ id: kpi.id, value: kpi.value }))).toEqual(before);
  });
});

describe('LastUpdated', () => {
  it('renders the label and the formatted data-load time', () => {
    const { container } = render(
      <LastUpdated loadedAt="2025-06-14T09:30:00.000Z" />,
    );

    const line = container.querySelector('.dashboard-last-updated');
    expect(line?.textContent?.startsWith('Last updated')).toBe(true);
    expect(line?.textContent).toContain('14 Jun 2025, 09:30 UTC');
    expect(screen.getByText('14 Jun 2025, 09:30 UTC').tagName).toBe('TIME');
  });

  it('sets the time dateTime attribute to the ISO input', () => {
    const loadedAt = '2025-06-14T09:30:00.000Z';
    const { container } = render(<LastUpdated loadedAt={loadedAt} />);

    expect(container.querySelector('time')?.getAttribute('dateTime')).toBe(loadedAt);
  });
});

describe('Dashboard placement', () => {
  it('renders Last updated as the sibling immediately after the KPI strip', () => {
    const { container } = render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Dashboard />
      </MemoryRouter>,
    );

    const strip = container.querySelector('.kpi-strip');
    const line = container.querySelector('.dashboard-last-updated');
    expect(strip).not.toBeNull();
    expect(line).not.toBeNull();
    expect(strip?.nextElementSibling).toBe(line);
    expect(line?.textContent?.startsWith('Last updated')).toBe(true);
  });
});