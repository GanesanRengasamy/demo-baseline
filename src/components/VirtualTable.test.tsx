import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import VirtualTable from './VirtualTable'

const rows = Array.from({ length: 100000 }, (_, i) => ({ id: i + 1 }))
const cols = [{ key: 'id', header: 'ID', width: 100, render: (r: { id: number }) => r.id }]
const props = { columns: cols, rows, sortKey: null, sortDir: 'asc' as const, onSort: () => {}, rowKey: (r: { id: number }) => r.id }

describe('VirtualTable', () => {
  it('renders only a small window of 100,000 rows and follows scrolling', () => {
    render(<VirtualTable {...props} />)
    const count = () => screen.getAllByRole('gridcell').length
    expect(count()).toBeLessThan(40)
    expect(screen.getByText('1')).toBeInTheDocument()
    fireEvent.scroll(screen.getByTestId('vt-scroll'), { target: { scrollTop: 36 * 50000 } })
    expect(count()).toBeLessThan(40)
    expect(screen.queryByText('1')).toBeNull()
    expect(screen.getByText('50001')).toBeInTheDocument()
  })

  it('shows aria-sort and calls onSort', () => {
    const calls: string[] = []
    render(<VirtualTable {...props} sortKey="id" sortDir="desc" onSort={(k) => calls.push(k)} />)
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending')
    fireEvent.click(screen.getByRole('button', { name: /ID/ }))
    expect(calls).toEqual(['id'])
  })

  it('shows the empty message', () => {
    render(<VirtualTable {...props} rows={[]} emptyMessage="Nothing" />)
    expect(screen.getByText('Nothing')).toBeInTheDocument()
  })
})
