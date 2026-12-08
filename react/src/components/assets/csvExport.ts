import type { Asset, AssetStatus } from '../../types/assets';

const BOM = '\uFEFF';

const STATUS_LABEL: Record<AssetStatus, string> = {
  InUse: 'Allocated',
  Available: 'Available',
  InRepair: 'In repair',
  Retired: 'Retired',
};

const HEADERS = ['Asset', 'Type', 'Status', 'Owner', 'Location', 'Purchased'];

function escapeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** ISO dates are rendered as `YYYY-MM-DD` (UTC date part, no locale). */
function formatDate(iso: string): string {
  return iso ? iso.slice(0, 10) : '';
}

/**
 * Convert asset rows to an RFC 4180 CSV string (CRLF line breaks) with the
 * Assets grid's visible columns. Prefixed with a UTF-8 BOM for Excel.
 */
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
  return BOM + lines.map((l) => l.map(escapeCell).join(',')).join('\r\n') + '\r\n';
}

export function downloadCsv(csv: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
