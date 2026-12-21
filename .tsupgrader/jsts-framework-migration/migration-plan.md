# React to Angular Migration Plan

Source and target are in the same npm package at the repository root. The source remains available until target validation is green. The user's complete-migration request authorizes the target-framework cutover and removal of React/Vite dependencies after validation.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| UI framework / startup | React 19 + Vite | Angular standalone + Angular CLI | Explicit request for full migration | Keep React | Angular build, tests, lint, dev HTTP probe | approved change |
| Public scripts | `dev`, `build`, `lint`, `preview`; no test | Same scripts on Angular; add `test` | Maintain familiar commands and supply requested coverage | Retain Vite command names only | Final command assertions | approved change |
| Data schema | Existing localStorage keys/version | Exact key/version preservation | Preserve user data | Introduce a new schema | Focused persistence tests | preserved |
| Icons | lucide-react production dependency | Inline SVG component | React component package not usable after cutover | lucide-angular | Angular build and UI inspection | approved change |
| CSS pipeline | Tailwind 4 Vite plugin | Tailwind 4 PostCSS plugin | Angular builder integration | Keep Vite in production graph | Angular build | approved change |
| Runtime floor | No package `engines`; Vite 7-compatible Node | No `engines` change; Angular CLI 21 supported Node | Target CLI compatibility; source already requires modern Node | Declare a new minimum | Source/target build on Node 24.11.1; no floor declaration added | preserved |
| Dev server | Vite dev + HMR | Angular CLI `ng serve` + live reload | Required Vite-to-Angular replacement | Keep Vite as normal `dev` | HTTP 200; live-edit equivalence is not a recorded mandatory assertion | approved change |
| Test tooling | No test script | Vitest once-mode and store tests | User requested focused coverage | Karma | `npm test` and runtime validation | approved change |

## Dependency-ordered work items

| # | Work item | Source evidence | Target design | Dependencies | Validation | Status |
|---|---|---|---|---|---|---|
| 1 | Inventory and source baseline | Root `package.json`, `vite.config.js`, `src/main.jsx`, modified `src/App.jsx`, `eslint.config.js`; 24 React component declarations | Capture existing-tree baseline and document localStorage/UI contracts | None | Standalone baseline: build/lint/home HTTP 200 | done |
| 2 | Angular foundation | React DOM entry and Vite configs | Angular 21 standalone bootstrap, application builder, TS configs and Tailwind PostCSS | 1 | `npm run build` | done |
| 3 | Typed model and persistence | Inline seed data, state/hooks, localStorage helpers in `src/App.jsx` | `models/entities.ts`, `core/services/project-store.service.ts`; preserve seed data and keys | 2 | Vitest calculations/storage tests | done |
| 4 | Shared UI and app shell | Sidebar, reusable controls, toast and modal components | Inline SVG icons, toast/confirm/user dialogs, responsive shell and dark-mode persistence | 2, 3 | Build, lint, HTTP, screen review | done |
| 5 | Dashboard | Inline search, filters, sorting, project cards/reorder in App | Standalone dashboard feature | 3, 4 | Build, runtime HTTP, source-to-target screen review | done |
| 6 | Project and task feature families | Project detail/Kanban, task editor, statuses, drag-and-drop, Markdown and comments | Standalone project/task views backed by typed store | 3, 4 | Build, tests, feature code review | done |
| 7 | Other feature families | Overview, my tasks, creation, user management | Standalone feature components | 3, 4 | Build, tests, feature code review | done |
| 8 | Cross-cutting behavior | localStorage, filters/sorting, dark mode, dialogs, toasts/undo, drag-and-drop | Typed persistence and component event flows | 5-7 | Four focused tests, lint/build, runtime plan, HTTP 200; manual dashboard/filter-panel smoke check | done |
| 9 | Documentation and validation plan | Template README and source-only eval plan | English FIL A1 IHM README and final Angular eval plan | 2-8 | Final standalone replay; plan hash recorded | done |
| 10 | Cutover and source cleanup | `src/App.jsx`, `src/main.jsx`, Vite config and dependencies | Remove React/Vite source/dependencies after target runtime validation | 9 | Angular build/test/lint/dev/preview pass; React/Vite source and direct dependencies removed | done |
| 11 | Completion evidence | Migration artifacts | Record exact files, passing checks, contract statuses, and remaining gaps | 10 | Persisted standalone result matches final eval-plan hash; report records evidence and residual test scope | done |

## Target layout

- `src/app/models/` — typed entities and public data contracts.
- `src/app/core/services/` — state and persistence.
- `src/app/shared/components/` — icons and reusable dialogs/toasts.
- `src/app/features/dashboard/`, `projects/`, `tasks/`, `users/`, `overview/`, `my-tasks/` — standalone feature components.
- `src/main.ts` and `src/app/app.component.ts` — bootstrap and view shell. Router is intentionally not introduced because the source app had no URL route contract.

## Cutover gate

The final target standalone validation passed all five assertions before cutover completion: production build, four Vitest tests, lint, development HTTP 200, and preview HTTP 200. The Angular app now owns the public scripts; React/Vite source and direct dependencies are removed. Existing localStorage keys/version and public script names remain compatible; the requested one-shot `test` command is added.
