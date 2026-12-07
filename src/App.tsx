import { useEffect, useState } from 'react'
import ThemeToggle from './components/ThemeToggle'
import AssetsPage from './pages/AssetsPage'
import AssetHistoryPage from './pages/AssetHistoryPage'

const links = [
  { hash: '#assets', label: 'Assets', title: 'Asset inventory' },
  { hash: '#asset-history', label: 'Asset history', title: 'Asset history' },
]

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const active = links.find((l) => l.hash === hash) ?? links[0]

  return (
    <div className="flex h-screen bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <nav aria-label="Main" className="w-56 shrink-0 border-r border-slate-200 p-4 dark:border-slate-700">
        <div className="mb-6 text-lg font-semibold">IT Asset Portal</div>
        <ul>
          {links.map((l) => (
            <li key={l.hash}>
              <a
                href={l.hash}
                aria-current={l === active ? 'page' : undefined}
                className={`block rounded px-3 py-2 ${l === active ? 'bg-slate-100 font-medium dark:bg-slate-800' : ''}`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-3 dark:border-slate-700">
          <span className="font-medium">{active.title}</span>
          <ThemeToggle />
        </header>
        <main className="min-h-0 flex-1 overflow-auto p-6">
          {active.hash === '#asset-history' ? <AssetHistoryPage /> : <AssetsPage />}
        </main>
      </div>
    </div>
  )
}
