# IT Asset Portal

A React single-page app for an IT team: a Dashboard with KPI tiles and charts,
an Assets grid with filters and asset details, a Requests board (Kanban),
a Knowledge base and an asset Handover flow. It uses Syncfusion React
components (Grid, Charts, Kanban, Dialog, inputs). Data comes from JSON
fixtures in `react/src/data/`; there is no backend.

## Commands (run in `react/`)

| Command | What it does |
|---|---|
| `npm ci` | Install dependencies |
| `npm run dev` | Dev server on http://localhost:3000/it-asset-service-portal/react/ |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (run once) |
| `npm run build` | Production build into `react/build/` |

Run `npm run lint`, `npm test` and `npm run build` before opening a pull request.
All three run in CI on every pull request.

## Licence key

Syncfusion needs a licence key at runtime: copy `react/.env.example` to
`react/.env` and set `VITE_SYNCFUSION_LICENSE`. Never commit `.env` or any key.

## Folder layout

```
react/
  src/
    pages/            one file per route: Dashboard, Assets, Requests, Knowledge, Handover
    components/       shared shell (AppBar, Sidebar, PageHeader)
      dashboard/      KPI strip, charts, SLA at risk grid, data hooks
      assets/         asset grid, filters, detail modal, handover dialog
      requests/       Kanban board, cards, toolbar, New request dialog
      knowledge/      knowledge grid, category rail, article detail
    data/             JSON fixtures (assets, requests, knowledge, dashboard, people)
    types/            TypeScript types for the fixtures
    hooks/            useTheme (light / dark)
    __tests__/        Vitest unit tests
  scripts/            data generators
```

## Conventions

- TypeScript and function components with hooks.
- Keep data access in the `use*Data` hooks; components stay presentational.
- Add or update a unit test in `src/__tests__/` with every behaviour change.
- Keep pull requests small and focused on one work item.
