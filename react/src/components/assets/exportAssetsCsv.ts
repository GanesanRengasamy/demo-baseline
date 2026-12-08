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

/** Convert asset rows to an RFC 4180 CSV string (header row first, no BOM). */
export function assetsToCsv(rows: Asset[]): string {
  const lines = [HEADERS.join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.title,
        row.type,
        STATUS_LABEL[row.status] ?? row.status,
        row.owner?.name ?? '',
        row.location,
        formatDate(row.purchased),
      ]
        .map(escapeCell)
        .join(','),
    );
  }
  return lines.join('\r\n');
}

/** Download the rows as `assets-YYYY-MM-DD.csv` with a UTF-8 BOM for Excel. */
export function downloadAssetsCsv(rows: Asset[]): void {
  const blob = new Blob(['\uFEFF', assetsToCsv(rows)], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `assets-${formatDate(new Date().toISOString())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
