import { describe, expect, it } from 'vitest'
import { columns, filterRows, sortRows, type AssetHistoryEvent } from './assetHistory'

const mk = (id: number, o: Partial<AssetHistoryEvent> = {}): AssetHistoryEvent => ({
  id,
  assetTag: `AST-${id}`,
  assetName: 'Laptop',
  eventType: 'Updated',
  performedBy: 'Bob Smith',
  timestamp: '2021-01-01T10:00:00.000Z',
  location: 'London',
  notes: 'n',
  ...o,
})

const rows = [
  mk(3, { assetName: 'Printer', eventType: 'Retired', performedBy: 'Emma Brown', timestamp: '2021-03-10T10:00:00.000Z', location: 'Berlin', notes: 'Annual audit' }),
  mk(1, { timestamp: '2021-06-15T12:00:00.000Z' }),
  mk(2, { assetName: 'Phone', timestamp: '2021-01-20T12:00:00.000Z' }),
]

describe('columns', () => {
  it('defines the 8 columns', () => {
    expect(columns.map((c) => c.header)).toEqual([
      'ID', 'Asset tag', 'Asset name', 'Event type', 'Performed by', 'Timestamp', 'Location', 'Notes',
    ])
  })
})

describe('filterRows', () => {
  it('returns all rows with no filters', () => {
    expect(filterRows(rows, {})).toHaveLength(3)
  })
  it('filters id exactly', () => {
    expect(filterRows(rows, { id: '2' }).map((r) => r.id)).toEqual([2])
  })
  it.each([
    ['assetTag', 'ast-3', [3]],
    ['assetName', 'PRINT', [3]],
    ['eventType', 'retir', [3]],
    ['performedBy', 'emma', [3]],
    ['location', 'berl', [3]],
    ['notes', 'audit', [3]],
  ])('filters text column %s (case-insensitive contains)', (key, text, ids) => {
    expect(filterRows(rows, { [key]: text }).map((r) => r.id)).toEqual(ids)
  })
  it('filters by date range', () => {
    expect(filterRows(rows, { from: '2021-02-01', to: '2021-04-01' }).map((r) => r.id)).toEqual([3])
    expect(filterRows(rows, { from: '2021-06-01' }).map((r) => r.id)).toEqual([1])
    expect(filterRows(rows, { to: '2021-01-31' }).map((r) => r.id)).toEqual([2])
  })
  it('combines filters and can return empty', () => {
    expect(filterRows(rows, { assetName: 'phone', location: 'berlin' })).toEqual([])
  })
})

describe('sortRows', () => {
  it('returns the input without a sort', () => {
    expect(sortRows(rows, null)).toBe(rows)
  })
  it('sorts numbers both ways without mutating', () => {
    expect(sortRows(rows, { key: 'id', dir: 'asc' }).map((r) => r.id)).toEqual([1, 2, 3])
    expect(sortRows(rows, { key: 'id', dir: 'desc' }).map((r) => r.id)).toEqual([3, 2, 1])
    expect(rows.map((r) => r.id)).toEqual([3, 1, 2])
  })
  it('sorts dates and text', () => {
    expect(sortRows(rows, { key: 'timestamp', dir: 'asc' }).map((r) => r.id)).toEqual([2, 3, 1])
    expect(sortRows(rows, { key: 'assetName', dir: 'asc' }).map((r) => r.assetName)).toEqual(['Laptop', 'Phone', 'Printer'])
  })
  it('is stable for equal keys in both directions', () => {
    const eq = [mk(5), mk(4), mk(6)]
    expect(sortRows(eq, { key: 'location', dir: 'asc' }).map((r) => r.id)).toEqual([5, 4, 6])
    expect(sortRows(eq, { key: 'location', dir: 'desc' }).map((r) => r.id)).toEqual([5, 4, 6])
  })
})
