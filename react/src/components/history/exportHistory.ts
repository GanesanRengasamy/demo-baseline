import { HISTORY_COLUMNS } from '../../types/history';
import type { AssetHistoryRow } from '../../types/history';

function escapeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildHistoryCsv(rows: AssetHistoryRow[]): string {
  const lines = [HISTORY_COLUMNS.map((c) => escapeCell(c.label)).join(',')];
  for (const row of rows) {
    lines.push(HISTORY_COLUMNS.map((c) => escapeCell(row[c.key])).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
}

export function exportHistory(rows: AssetHistoryRow[], filename = 'asset-history.csv'): void {
  const blob = new Blob([buildHistoryCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
