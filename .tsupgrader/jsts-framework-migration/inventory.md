# React to Angular Migration Inventory

## Source project and baseline tree

- Repository/package: one npm package at the repository root (`s5-ihm`).
- Source framework: React 19.2 with JavaScript/JSX; target: Angular standalone TypeScript.
- Build/development: Vite 7 and `@vitejs/plugin-react`; public source scripts were `dev`, `build`, `lint`, and `preview` (no source `test` script).
- Styling: Tailwind CSS 4 via the Vite plugin, with `src/index.css`; `src/App.css` is the Vite template stylesheet and is not imported by the application entry.
- Icons: `lucide-react`.
- Entry: `src/main.jsx` mounts `src/App.jsx` into `#root`.
- Source inventory: 1 application file (`src/App.jsx`, 1,818 lines), 24 component declarations (9 shared UI primitives, 4 modals, 3 project/board components, 7 feature/navigation views, and the app shell), plus 2 data constants. `src/main.jsx` is the sole source entry. The existing app's dashboard is inline in `App`, not a separate source component.
- Feature families: dashboard, project detail/board, task detail, overview, my tasks, create project, user management; shared sidebar, dialogs, and toast.
- Local modifications present before migration: `src/App.jsx` and `eslint.config.js`. The source baseline below was captured from that working, modified tree; these changes were not reverted.
- Existing runtime/dependency artifacts: npm lockfile; no CI workflow was discovered that consumes the package's build output. Runtime host at baseline: Node v24.11.1 / npm 11.7.0. The package declared no `engines` floor; source Vite 7 and target Angular CLI 21 both require a supported modern Node runtime.

## Source behavior and integrations

| Area | Source implementation / observable behavior |
|---|---|
| Dashboard | Project cards, search, progress/member/deadline filters, overdue toggle, deadline/name/progress sorting, ascending/descending direction, default-condition-only project reorder, progress and task counts. |
| Projects | Create/delete project, project details, team members, project deadline/progress, customizable Kanban columns, drag/reorder columns and tasks. |
| Tasks | Create/edit/delete tasks, status, assignee, creator, deadline validation, priority/tag, Markdown editor/preview/checklist toggles, comments, deletion undo toast. |
| Other screens | Overview metrics and upcoming deadlines, cross-project task search/status filters, user directory/workload, user add/edit/delete (default admin protected). |
| Shared UI | Sidebar navigation, light/dark theme, confirmation dialogs, add-member/user dialogs, timed success/error/info toast with optional action. |
| Persistence | `projects`, `users`, `darkMode`, `dataVersion`, `tasks_<projectId>`, and `columns_<projectId>` localStorage keys; `dataVersion` is `2026-12-21-v1`. |
| Styling/icons | Tailwind CSS 4 utilities and dark variant; Lucide React components. |

## Source baseline evidence

- Baseline captured before migration edits with `typescript_validate_runtime` in standalone mode; exact persisted evidence is `.tsupgrader/jsts-framework-migration/source-baseline-result.json` (source plan hash `6de61f38bce5fed5c8db07d7831d3a2d6127525e2817be12b93c86ca017dab60`).
- Baseline status: `pristine-baseline` of the user's already-modified working tree; no source repair was needed.
- Assertions: `npm run build` passed; `npm run lint` passed; Vite home endpoint returned HTTP 200. Result: 3 passed, 0 failed, 0 skipped.
- Earlier source npm install attempts encountered a Windows native Lightning CSS/Rollup file lock; the baseline ran against the existing dependency tree successfully. The Angular dependency installation later succeeded after the stale Vite server process was stopped.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| UI framework and startup | React 19 + Vite | Angular standalone + Angular CLI | Explicit full-migration request | Retain React/Vite | Angular production build and runtime plan | approved change |
| Public commands | `dev`, `build`, `lint`, `preview`; no `test` | Preserve these names; add one-shot `test` | Angular integration and requested test coverage | Keep only source scripts | Final npm command and runtime-plan checks | approved change |
| Local-storage schema | Existing keys and `dataVersion` | Same keys/version and compatible shapes | Protect existing browser data | New schema/migration | Storage-focused tests and source review | preserved |
| Icon production dependency | `lucide-react` | Inline SVG `app-icon` component | React-specific icon package cannot be used in standalone Angular | `lucide-angular` or custom SVGs | Target build and UI inspection | approved change |
| Tailwind integration | Tailwind 4 Vite plugin | Tailwind 4 PostCSS plugin | Angular's build pipeline | Retain Vite build integration | Angular build and HTTP startup | approved change |
| Minimum Node support | No `engines` declaration; Vite 7 supported Node line | No declared `engines` change; Angular CLI 21-compatible Node line | Target CLI requires supported Node; Vite 7 already required a modern supported line | Add an `engines` floor | Same host source/target builds; no declared floor raised | preserved |
| Dev-server behavior | Vite dev/HMR | Angular CLI serve/live reload | Required by requested Vite-to-Angular cutover | Keep a second Vite app command | Angular watch rebuild observed during a temporary stylesheet edit; final dev and preview HTTP probes returned 200 | approved change |
| Test tooling | No test command or test files | Vitest `test` script with focused store tests | Explicit request for tests and test script | Angular Karma setup | `npm run test`, runtime plan | approved change |
