import { createElement } from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useAssetHistoryData, filterHistory, sortHistory } from '../components/history/useAssetHistoryData';
import { buildHistoryCsv, exportHistory } from '../components/history/exportHistory';
import AssetHistory from '../pages/AssetHistory';
import { HISTORY_COLUMNS } from '../types/history';
import type { AssetHistoryRow } from '../types/history';

const mk = (n: number, o: Partial<AssetHistoryRow> = {}): AssetHistoryRow => ({
  id: `H-${n}`, assetId: `A-${n}`, assetName: `Laptop ${n}`, event: 'assigned',
  date: `2026-01-0${n}T00:00:00Z`, user: 'Alex', location: 'HQ', note: 'n', ...o,
});
const SAMPLE = [mk(1, { event: 'Repaired', note: 'say "hi", ok' }), mk(3), mk(2, { user: 'Dana' })];

describe('filter and sort', () => {
  it('filters every column case-insensitively', () => {
    for (const c of HISTORY_COLUMNS) {
      const value = SAMPLE[0][c.key].toUpperCase().slice(0, 4);
      const out = filterHistory(SAMPLE, { [c.key]: value });
      expect(out).toContain(SAMPLE[0]);
    }
    expect(filterHistory(SAMPLE, { event: 'repair', id: 'h-1' })).toEqual([SAMPLE[0]]);
    expect(filterHistory(SAMPLE, { user: 'zzz' })).toEqual([]);
  });

  it('sorts ascending, descending and cycles back to none', () => {
    expect(sortHistory(SAMPLE, { key: 'id', direction: 'asc' }).map((r) => r.id)).toEqual(['H-1', 'H-2', 'H-3']);
    const { result } = renderHook(() => useAssetHistoryData(SAMPLE));
    act(() => result.current.toggleSort('id'));
    expect(result.current.rows.map((r) => r.id)).toEqual(['H-1', 'H-2', 'H-3']);
    act(() => result.current.toggleSort('id'));
    expect(result.current.rows.map((r) => r.id)).toEqual(['H-3', 'H-2', 'H-1']);
    act(() => result.current.toggleSort('id'));
    expect(result.current.rows).toEqual(SAMPLE);
  });
});

describe('export', () => {
  it('builds a BOM csv with headers and escaped cells', () => {
    const csv = buildHistoryCsv([SAMPLE[0]]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const lines = csv.slice(1).split('\r\n');
    expect(lines[0].split(',')).toHaveLength(8);
    expect(lines[1]).toContain('"say ""hi"", ok"');
  });

  it('downloads a file', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    exportHistory(SAMPLE);
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });
});

describe('AssetHistory page', () => {
  it('mounts only a window of the 100,000 rows and filters', () => {
    render(createElement(AssetHistory));
    expect(screen.getByText(/of 100,000 events/)).toBeTruthy();
    const mounted = document.querySelectorAll('.ah-table__row--body').length;
    expect(mounted).toBeGreaterThan(0);
    expect(mounted).toBeLessThan(60);
    fireEvent.change(screen.getByLabelText('Filter ID'), { target: { value: 'no-such-id' } });
    expect(screen.getByText(/No history events match/)).toBeTruthy();
  });
});
