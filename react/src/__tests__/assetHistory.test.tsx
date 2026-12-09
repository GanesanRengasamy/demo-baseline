import { describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import rows from '../data/asset-history.json';
import useAssetHistoryData from '../components/assetHistory/useAssetHistoryData';
import { formatDate } from '../utils/formatDate';
import { breadcrumbsForPathname } from '../types/navigation';

const excelExport = vi.fn();
let gridProps: Record<string, unknown> = {};

vi.mock('@syncfusion/ej2-react-grids', async () => {
  const React = await import('react');
  const Grid = React.forwardRef((props: Record<string, unknown>, ref) => {
    gridProps = props;
    React.useImperativeHandle(ref, () => ({ excelExport }));
    return <div data-testid="grid" />;
  });
  const Noop = () => null;
  return {
    GridComponent: Grid,
    ColumnsDirective: Noop,
    ColumnDirective: Noop,
    Inject: Noop,
    VirtualScroll: {},
    Sort: {},
    Filter: {},
    ExcelExport: {},
  };
});

import AssetHistory from '../pages/AssetHistory';

describe('asset history', () => {
  it('hook returns all fixture rows', () => {
    const { result } = renderHook(() => useAssetHistoryData());
    expect(result.current).toHaveLength(rows.length);
    expect(result.current.length).toBe(100000);
  });

  it('formatDate formats ISO UTC and passes through invalid input', () => {
    expect(formatDate('2026-06-19T15:56:57.775Z')).toBe('2026-06-19 15:56');
    expect(formatDate('nope')).toBe('nope');
  });

  it('resolves breadcrumbs for /asset-history', () => {
    expect(breadcrumbsForPathname('/asset-history').map((b) => b.label)).toEqual([
      'Home',
      'Asset history',
    ]);
  });

  it('renders the page with a virtualized, sortable, filterable grid', () => {
    render(
      <MemoryRouter>
        <AssetHistory />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Asset history' })).toBeTruthy();
    expect(screen.getByTestId('grid')).toBeTruthy();
    expect(gridProps.enableVirtualization).toBe(true);
    expect(gridProps.allowSorting).toBe(true);
    expect(gridProps.allowFiltering).toBe(true);
    expect((gridProps.dataSource as unknown[]).length).toBe(100000);
  });

  it('Export to Excel calls excelExport on the grid', () => {
    cleanup();
    render(
      <MemoryRouter>
        <AssetHistory />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText('Export to Excel'));
    expect(excelExport).toHaveBeenCalledTimes(1);
  });
});
