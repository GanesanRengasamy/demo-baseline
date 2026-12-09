/** Format an ISO UTC timestamp as `YYYY-MM-DD HH:mm` (UTC). Returns the input when it does not parse. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

export default formatDate;
