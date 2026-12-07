import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AssetHistoryPage from './AssetHistoryPage'
import App from '../App'
import type { AssetHistoryEvent } from '../lib/assetHistory'
import * as xlsx from '../lib/xlsx'

const mk = (id: number, o: Partial<AssetHistoryEvent> = {}): AssetHistoryEvent => ({
  id,
  assetTag: `AST-${id}`,
  assetName: 'Laptop',
  eventType: 'Updated',
  performedBy: 'Bob Smith',
  timestamp: '2021-01-01T10:00:00.000Z',
  location: 'London',
  notes: 'note',
  ...o,
})
const data = [
  mk(1, { timestamp: '2021-06-15T12:00:00.000Z' }),
  mk(2, { assetName: 'Phone', eventType: 'Retired', performedBy: 'Emma Brown', location: 'Berlin', notes: 'Annual audit', timestamp: '2021-03-10T12:00:00.000Z' }),
  mk(3, { assetName: 'Printer', timestamp: '2021-01-20T12:00:00.000Z' }),
]
const loader = () => Promise.resolve(data)
const ids = () => screen.getAllByRole('row').slice(2).map((r) => within(r).getAllByRole('gridcell')[0].textContent)

let download: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  download = vi.spyOn(xlsx, 'downloadXlsx').mockImplementation(() => {})
})

describe('AssetHistoryPage', () => {
  it('shows heading, loading, columns and rows', async () => {
    render(<AssetHistoryPage load={loader} />)
    expect(screen.getByRole('heading', { name: 'Asset history' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)
    expect(await screen.findByText('Printer')).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent?.replace(/[▲▼]/g, ''))).toEqual([
      'ID', 'Asset tag', 'Asset name', 'Event type', 'Performed by', 'Timestamp', 'Location', 'Notes',
    ])
    expect(ids()).toEqual(['1', '2', '3'])
  })

  it('sorts on header click: asc, desc, none', async () => {
    render(<AssetHistoryPage load={loader} />)
    await screen.findByText('Printer')
    const header = screen.getByRole('columnheader', { name: /Timestamp/ })
    await userEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    expect(ids()).toEqual(['3', '2', '1'])
    await userEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(ids()).toEqual(['1', '2', '3'])
    await userEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'none')
  })

  it.each([
    ['Filter ID', '2'],
    ['Filter Asset tag', 'ast-2'],
    ['Filter Asset name', 'phone'],
    ['Filter Event type', 'retired'],
    ['Filter Performed by', 'emma'],
    ['Filter Location', 'berlin'],
    ['Filter Notes', 'audit'],
  ])('filters with %s', async (label, value) => {
    render(<AssetHistoryPage load={loader} />)
    await screen.findByText('Printer')
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
    await waitFor(() => expect(ids()).toEqual(['2']))
  })

  it('filters by timestamp range', async () => {
    render(<AssetHistoryPage load={loader} />)
    await screen.findByText('Printer')
    fireEvent.change(screen.getByLabelText('Timestamp from'), { target: { value: '2021-03-01' } })
    fireEvent.change(screen.getByLabelText('Timestamp to'), { target: { value: '2021-03-31' } })
    await waitFor(() => expect(ids()).toEqual(['2']))
  })

  it('shows empty state and disables export', async () => {
    render(<AssetHistoryPage load={loader} />)
    await screen.findByText('Printer')
    fireEvent.change(screen.getByLabelText('Filter Notes'), { target: { value: 'zzz' } })
    expect(await screen.findByText(/no events match/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export to Excel' })).toBeDisabled()
  })

  it('exports the filtered and sorted rows', async () => {
    const toXlsx = vi.spyOn(xlsx, 'toXlsx')
    render(<AssetHistoryPage load={loader} />)
    await screen.findByText('Printer')
    fireEvent.change(screen.getByLabelText('Filter Location'), { target: { value: 'london' } })
    await waitFor(() => expect(ids()).toEqual(['1', '3']))
    await userEvent.click(within(screen.getByRole('columnheader', { name: /^ID/ })).getByRole('button'))
    await userEvent.click(within(screen.getByRole('columnheader', { name: /^ID/ })).getByRole('button'))
    await userEvent.click(screen.getByRole('button', { name: 'Export to Excel' }))
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1))
    expect(download.mock.calls[0][1]).toBe('asset-history.xlsx')
    const [header, rows] = toXlsx.mock.calls[0]
    expect(header).toHaveLength(8)
    expect(rows.map((r) => r[0])).toEqual([3, 1])
    await waitFor(() => expect(screen.getByRole('button', { name: 'Export to Excel' })).toBeEnabled())
  })

  it('shows an inline error when export fails', async () => {
    download.mockImplementation(() => {
      throw new Error('x')
    })
    render(<AssetHistoryPage load={loader} />)
    await screen.findByText('Printer')
    await userEvent.click(screen.getByRole('button', { name: 'Export to Excel' }))
    expect(await screen.findByText(/export failed/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export to Excel' })).toBeEnabled()
  })

  it('shows load failure and retries', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue(data)
    render(<AssetHistoryPage load={load} />)
    expect(await screen.findByText(/could not load/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Printer')).toBeInTheDocument()
  })

  it('loads all 100,000 rows of the real fixture', async () => {
    render(<AssetHistoryPage />)
    expect(await screen.findByText(/100,000 of 100,000 rows/, undefined, { timeout: 30000 })).toBeInTheDocument()
    expect(screen.getAllByRole('row').length).toBeLessThan(60)
  }, 60000)
})

describe('App navigation', () => {
  it('opens the Asset history page from the nav', async () => {
    render(<App />)
    const link = screen.getByRole('link', { name: 'Asset history' })
    expect(link).toHaveAttribute('href', '#asset-history')
    window.location.hash = '#asset-history'
    expect(await screen.findByRole('heading', { name: 'Asset history' })).toBeInTheDocument()
    expect(link).toHaveAttribute('aria-current', 'page')
    window.location.hash = ''
  })
})
