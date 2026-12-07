import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import VirtualTable, { type VTColumn } from '../components/VirtualTable'
import {
  columns,
  filterRows,
  formatTimestamp,
  sortRows,
  type AssetHistoryEvent,
  type ColumnKey,
  type Filters,
  type Sort,
} from '../lib/assetHistory'
import { downloadXlsx, toXlsx } from '../lib/xlsx'

const defaultLoad = async () => (await import('../fixtures/assetHistory.json')).default as AssetHistoryEvent[]

const inputClass =
  'w-full rounded border border-slate-300 bg-white px-1 py-1 text-xs dark:border-slate-600 dark:bg-slate-900'

export default function AssetHistoryPage({ load = defaultLoad }: { load?: () => Promise<AssetHistoryEvent[]> }) {
  const [rows, setRows] = useState<AssetHistoryEvent[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [filters, setFilters] = useState<Filters>({})
  const [sort, setSort] = useState<Sort | null>(null)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoadError(false)
    setRows(null)
    load().then(
      (r) => !cancelled && setRows(r),
      () => !cancelled && setLoadError(true),
    )
    return () => {
      cancelled = true
    }
  }, [load, attempt])

  const deferredFilters = useDeferredValue(filters)
  const shown = useMemo(
    () => (rows ? sortRows(filterRows(rows, deferredFilters), sort) : []),
    [rows, deferredFilters, sort],
  )

  const onSort = useCallback((key: string) => {
    setSort((s) => {
      if (!s || s.key !== key) return { key: key as ColumnKey, dir: 'asc' }
      if (s.dir === 'asc') return { key: s.key, dir: 'desc' }
      return null
    })
  }, [])

  const setFilter = (key: string, value: string) => setFilters((f) => ({ ...f, [key]: value }))

  const tableColumns: VTColumn<AssetHistoryEvent>[] = useMemo(
    () =>
      columns.map((c) => ({
        key: c.key,
        header: c.header,
        width: c.width,
        render: (r: AssetHistoryEvent) => (c.key === 'timestamp' ? formatTimestamp(r.timestamp) : r[c.key]),
      })),
    [],
  )

  const filterRow = (
    <div
      role="row"
      className="grid border-b border-slate-200 dark:border-slate-700"
      style={{ gridTemplateColumns: columns.map((c) => `${c.width}px`).join(' ') }}
    >
      {columns.map((c) => (
        <div key={c.key} role="gridcell" className="px-1 py-1">
          {c.type === 'date' ? (
            <div className="flex flex-col gap-1">
              <input type="date" aria-label="Timestamp from" className={inputClass} value={filters.from ?? ''} onChange={(e) => setFilter('from', e.target.value)} />
              <input type="date" aria-label="Timestamp to" className={inputClass} value={filters.to ?? ''} onChange={(e) => setFilter('to', e.target.value)} />
            </div>
          ) : (
            <input
              type={c.type === 'number' ? 'number' : 'text'}
              aria-label={`Filter ${c.header}`}
              placeholder="Filter"
              className={inputClass}
              value={filters[c.key] ?? ''}
              onChange={(e) => setFilter(c.key, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  )

  const onExport = () => {
    setExporting(true)
    setExportError(false)
    // let the disabled state paint before the heavy work
    setTimeout(() => {
      try {
        const data = shown.map((r) => columns.map((c) => r[c.key]))
        downloadXlsx(toXlsx(columns.map((c) => c.header), data), 'asset-history.xlsx')
      } catch {
        setExportError(true)
      } finally {
        setExporting(false)
      }
    }, 0)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Asset history</h1>
        <div className="flex items-center gap-3">
          {rows && (
            <span className="text-sm text-slate-500" aria-live="polite">
              {shown.length.toLocaleString()} of {rows.length.toLocaleString()} rows
            </span>
          )}
          <button
            type="button"
            onClick={onExport}
            disabled={!rows || exporting || shown.length === 0}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            Export to Excel
          </button>
        </div>
      </div>
      {exportError && (
        <p role="alert" className="mb-2 text-sm text-red-600">
          Export failed. Please try again.
        </p>
      )}
      {loadError ? (
        <div role="alert" className="text-sm">
          <p className="mb-2 text-red-600">Could not load the asset history.</p>
          <button type="button" onClick={() => setAttempt((a) => a + 1)} className="rounded border border-slate-300 px-3 py-1">
            Retry
          </button>
        </div>
      ) : !rows ? (
        <p role="status">Loading asset history…</p>
      ) : (
        <VirtualTable
          columns={tableColumns}
          rows={shown}
          sortKey={sort?.key ?? null}
          sortDir={sort?.dir ?? 'asc'}
          onSort={onSort}
          filterRow={filterRow}
          rowKey={(r) => r.id}
          emptyMessage="No events match the current filters."
        />
      )}
    </div>
  )
}
