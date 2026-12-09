export interface AssetHistoryRow {
  id: string;
  assetId: string;
  assetName: string;
  event: string;
  date: string;
  user: string;
  location: string;
  note: string;
}

export type HistoryColumnKey = keyof AssetHistoryRow;

export const HISTORY_COLUMNS: readonly { key: HistoryColumnKey; label: string; width: number }[] = [
  { key: 'id', label: 'ID', width: 110 },
  { key: 'assetId', label: 'Asset ID', width: 110 },
  { key: 'assetName', label: 'Asset name', width: 220 },
  { key: 'event', label: 'Event', width: 120 },
  { key: 'date', label: 'Date', width: 210 },
  { key: 'user', label: 'User', width: 160 },
  { key: 'location', label: 'Location', width: 160 },
  { key: 'note', label: 'Note', width: 280 },
];

export interface HistorySortState {
  key: HistoryColumnKey;
  direction: 'asc' | 'desc';
}

export type HistoryFilters = Partial<Record<HistoryColumnKey, string>>;
