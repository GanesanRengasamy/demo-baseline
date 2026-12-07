import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import AssetsPage from './AssetsPage'
import App from '../App'
import { assets } from '../data/assets'

describe('AssetsPage', () => {
  it('has about 200 sample assets', () => {
    expect(assets).toHaveLength(200)
    expect(new Set(assets.map((a) => a.tag)).size).toBe(200)
  })

  it('renders the heading and column headers', () => {
    render(<AssetsPage />)
    expect(screen.getByRole('heading', { name: 'Assets' })).toBeInTheDocument()
    for (const h of ['Tag', 'Name', 'Type', 'Owner', 'Status', 'Location']) {
      expect(screen.getAllByText(h).length).toBeGreaterThan(0)
    }
  })

  it('renders asset rows', async () => {
    const { container } = render(<AssetsPage />)
    expect(container.querySelector('.e-grid')).not.toBeNull()
    expect((await screen.findAllByText('AST-0001')).length).toBeGreaterThan(0)
  })
})

describe('App shell', () => {
  it('shows left nav and toggles dark theme', async () => {
    render(<App />)
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /dark theme/i }))
    expect(document.documentElement).toHaveClass('dark')
    await userEvent.click(screen.getByRole('button', { name: /light theme/i }))
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
