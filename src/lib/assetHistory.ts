export interface AssetHistoryEvent {
  id: number
  assetTag: string
  assetName: string
  eventType: string
  performedBy: string
  timestamp: string
  location: string
  notes: string
}

export type ColumnKey = keyof AssetHistoryEvent

export interface ColumnDef {
  key: ColumnKey
  header: string
  type: 'number' | 'text' | 'date'
  width: number
}

export const columns: ColumnDef[] = [
  { key: 'id', header: 'ID', type: 'number', width: 90 },
  { key: 'assetTag', header: 'Asset tag', type: 'text', width: 120 },
  { key: 'assetName', header: 'Asset name', type: 'text', width: 200 },
  { key: 'eventType', header: 'Event type', type: 'text', width: 130 },
  { key: 'performedBy', header: 'Performed by', type: 'text', width: 160 },
  { key: 'timestamp', header: 'Timestamp', type: 'date', width: 190 },
  { key: 'location', header: 'Location', type: 'text', width: 130 },
  { key: 'notes', header: 'Notes', type: 'text', width: 220 },
]

/** Text columns: contains. id: exact number. timestamp: "from|to" as yyyy-mm-dd (either may be empty). */
export interface Filters {
  [key: string]: string | undefined
  from?: string
  to?: string
  id?: string
}

export interface Sort {
  key: ColumnKey
  dir: 'asc' | 'desc'
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
}

export function filterRows(rows: AssetHistoryEvent[], filters: Filters): AssetHistoryEvent[] {
  const idText = (filters.id ?? '').trim()
  const idNum = idText === '' ? null : Number(idText)
  const from = filters.from ? new Date(`${filters.from}T00:00:00`).getTime() : null
  const to = filters.to ? new Date(`${filters.to}T23:59:59.999`).getTime() : null
  const texts = columns
    .filter((c) => c.type === 'text' && (filters[c.key] ?? '').trim() !== '')
    .map((c) => [c.key, (filters[c.key] as string).trim().toLowerCase()] as const)

  if (idNum === null && from === null && to === null && texts.length === 0) return rows
  return rows.filter((r) => {
    if (idNum !== null && r.id !== idNum) return false
    if (from !== null || to !== null) {
      const t = new Date(r.timestamp).getTime()
      if (from !== null && t < from) return false
      if (to !== null && t > to) return false
    }
    for (const [key, text] of texts) {
      if (!String(r[key]).toLowerCase().includes(text)) return false
    }
    return true
  })
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })

export function sortRows(rows: AssetHistoryEvent[], sort: Sort | null): AssetHistoryEvent[] {
  if (!sort) return rows
  const { key, dir } = sort
  const m = dir === 'asc' ? 1 : -1
  const type = columns.find((c) => c.key === key)?.type
  const cmp = (a: AssetHistoryEvent, b: AssetHistoryEvent): number => {
    if (type === 'number') return (a[key] as number) - (b[key] as number)
    if (type === 'date') return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    return collator.compare(String(a[key]), String(b[key]))
  }
  return rows
    .map((r, i) => [r, i] as const)
    .sort((x, y) => m * cmp(x[0], y[0]) || x[1] - y[1])
    .map((x) => x[0])
}
