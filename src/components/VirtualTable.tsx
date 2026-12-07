import { useState, type ReactNode } from 'react'

export interface VTColumn<T> {
  key: string
  header: string
  width: number
  render: (row: T) => ReactNode
}

interface Props<T> {
  columns: VTColumn<T>[]
  rows: T[]
  rowHeight?: number
  height?: number
  overscan?: number
  sortKey: string | null
  sortDir: 'asc' | 'desc'
  onSort: (key: string) => void
  filterRow?: ReactNode
  emptyMessage?: string
  rowKey: (row: T) => string | number
}

export default function VirtualTable<T>({
  columns,
  rows,
  rowHeight = 36,
  height = 480,
  overscan = 5,
  sortKey,
  sortDir,
  onSort,
  filterRow,
  emptyMessage = 'No rows',
  rowKey,
}: Props<T>) {
  const [scrollTop, setScrollTop] = useState(0)
  const total = rows.length
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const end = Math.min(total, Math.ceil((scrollTop + height) / rowHeight) + overscan)
  const visible = rows.slice(start, end)
  const width = columns.reduce((s, c) => s + c.width, 0)
  const template = columns.map((c) => `${c.width}px`).join(' ')

  return (
    <div
      role="grid"
      aria-rowcount={total + 1}
      aria-colcount={columns.length}
      data-testid="vt-scroll"
      className="overflow-auto rounded border border-slate-200 dark:border-slate-700"
      style={{ height }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ width, minWidth: '100%' }}>
        <div className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800">
          <div role="row" className="grid border-b border-slate-200 dark:border-slate-700" style={{ gridTemplateColumns: template }}>
            {columns.map((c) => (
              <div
                key={c.key}
                role="columnheader"
                aria-sort={sortKey === c.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                className="px-2 py-2 text-left text-sm font-semibold"
              >
                <button type="button" onClick={() => onSort(c.key)} className="flex w-full items-center gap-1 text-left">
                  {c.header}
                  <span aria-hidden="true">{sortKey === c.key ? (sortDir === 'asc' ? '▲' : '▼') : ''}</span>
                </button>
              </div>
            ))}
          </div>
          {filterRow}
        </div>
        {total === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">{emptyMessage}</p>
        ) : (
          <div style={{ height: total * rowHeight, position: 'relative' }}>
            {visible.map((row, i) => (
              <div
                key={rowKey(row)}
                role="row"
                aria-rowindex={start + i + 2}
                className="absolute left-0 grid border-b border-slate-100 text-sm dark:border-slate-800"
                style={{ top: (start + i) * rowHeight, height: rowHeight, gridTemplateColumns: template }}
              >
                {columns.map((c) => (
                  <div key={c.key} role="gridcell" className="truncate px-2 leading-9" style={{ lineHeight: `${rowHeight}px` }}>
                    {c.render(row)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
