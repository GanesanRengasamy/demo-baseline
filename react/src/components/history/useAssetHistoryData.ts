import { useCallback, useMemo, useState } from 'react';
import historyJson from '../../data/asset-history.json';
import type {
  AssetHistoryRow,
  HistoryColumnKey,
  HistoryFilters,
  HistorySortState,
} from '../../types/history';

const ALL_ROWS = historyJson as AssetHistoryRow[];

export function filterHistory(rows: AssetHistoryRow[], filters: HistoryFilters): AssetHistoryRow[] {
  const active = (Object.entries(filters) as [HistoryColumnKey, string][])
    .map(([key, value]) => [key, value.trim().toLowerCase()] as const)
    .filter(([, value]) => value !== '');
  if (active.length === 0) return rows;
  return rows.filter((row) => active.every(([key, value]) => row[key].toLowerCase().includes(value)));
}

export function sortHistory(rows: AssetHistoryRow[], sort: HistorySortState | null): AssetHistoryRow[] {
  if (!sort) return rows;
  const { key, direction } = sort;
  const factor = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => factor * a[key].localeCompare(b[key], undefined, { numeric: true }));
}

export function useAssetHistoryData(source: AssetHistoryRow[] = ALL_ROWS) {
  const [filters, setFilters] = useState<HistoryFilters>({});
  const [sort, setSort] = useState<HistorySortState | null>(null);

  const filtered = useMemo(() => filterHistory(source, filters), [source, filters]);
  const rows = useMemo(() => sortHistory(filtered, sort), [filtered, sort]);

  const setFilter = useCallback((key: HistoryColumnKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);
  const clearFilters = useCallback(() => setFilters({}), []);

  /** Cycle asc → desc → none for a column. */
  const toggleSort = useCallback((key: HistoryColumnKey) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
  }, []);

  return {
    rows,
    totalCount: source.length,
    filteredCount: rows.length,
    sort,
    toggleSort,
    filters,
    setFilter,
    clearFilters,
  };
}

export type AssetHistoryData = ReturnType<typeof useAssetHistoryData>;
