import ThemeToggle from './components/ThemeToggle'
import AssetsPage from './pages/AssetsPage'

export default function App() {
  return (
    <div className="flex h-screen bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <nav aria-label="Main" className="w-56 shrink-0 border-r border-slate-200 p-4 dark:border-slate-700">
        <div className="mb-6 text-lg font-semibold">IT Asset Portal</div>
        <ul>
          <li>
            <a
              href="#assets"
              aria-current="page"
              className="block rounded bg-slate-100 px-3 py-2 font-medium dark:bg-slate-800"
            >
              Assets
            </a>
          </li>
        </ul>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-3 dark:border-slate-700">
          <span className="font-medium">Asset inventory</span>
          <ThemeToggle />
        </header>
        <main className="min-h-0 flex-1 overflow-auto p-6">
          <AssetsPage />
        </main>
      </div>
    </div>
  )
}
