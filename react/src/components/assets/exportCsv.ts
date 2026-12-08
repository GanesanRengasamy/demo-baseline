import type { Asset, AssetStatus } from '../../types/assets';

const STATUS_LABEL: Record<AssetStatus, string> = {
  InUse: 'Allocated',
  Available: 'Available',
  InRepair: 'In repair',
  Retired: 'Retired',
};

const HEADERS = ['Asset', 'Type', 'Status', 'Owner', 'Location', 'Purchased'];

/** Format an ISO date as `YYYY-MM-DD` (same as the asset detail modal). */
export function formatDate(iso: string): string {
  if (!iso) return '';
  return iso.length >= 10 ? iso.slice(0, 10) : iso;
}

function escapeField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Convert the rows to an RFC 4180 CSV string with a UTF-8 BOM. */
export function assetsToCsv(rows: Asset[]): string {
  const lines = [HEADERS, ...rows.map((row) => [
    row.title,
    row.type,
    STATUS_LABEL[row.status] ?? row.status,
    row.owner?.name ?? 'Unassigned',
    row.location,
    formatDate(row.purchased),
  ])].map((cells) => cells.map(escapeField).join(','));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

/** Trigger a browser download of the CSV text. */
export function downloadCsv(csv: string, filename: string): void {
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
