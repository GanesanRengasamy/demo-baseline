import type { Asset, AssetStatus } from '../../types/assets';
import { formatDate } from './AssetDetailModal';

const HEADERS = ['Asset', 'Type', 'Status', 'Owner', 'Location', 'Purchased'];

const STATUS_LABEL: Record<AssetStatus, string> = {
  InUse: 'Allocated',
  Available: 'Available',
  InRepair: 'In repair',
};

function escapeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export interface AssetSort {
  field: string;
  direction: 'Ascending' | 'Descending';
}

/** Order rows like the grid does for its active sort columns (stable). */
export function sortAssets(rows: Asset[], sorts: AssetSort[]): Asset[] {
  if (sorts.length === 0) return rows;
  return [...rows].sort((a, b) => {
    for (const { field, direction } of sorts) {
      const x = String((a as unknown as Record<string, unknown>)[field] ?? '');
      const y = String((b as unknown as Record<string, unknown>)[field] ?? '');
      const cmp = x.localeCompare(y);
      if (cmp !== 0) return direction === 'Descending' ? -cmp : cmp;
    }
    return 0;
  });
}

/** Convert assets to an RFC 4180 CSV string with the Assets grid columns. */
export function assetsToCsv(rows: Asset[]): string {
  const lines = [
    HEADERS,
    ...rows.map((a) => [
      a.title,
      a.type,
      STATUS_LABEL[a.status] ?? a.status,
      a.owner?.name ?? '',
      a.location,
      formatDate(a.purchased),
    ]),
  ];
  return lines.map((cells) => cells.map(escapeCell).join(',')).join('\r\n');
}

/** Download the assets as a UTF-8 CSV (with BOM so Excel detects UTF-8). */
export function downloadAssetsCsv(
  rows: Asset[],
  filename = `assets-${new Date().toISOString().slice(0, 10)}.csv`,
): void {
  const blob = new Blob(['\uFEFF' + assetsToCsv(rows)], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
