# Project Management Dashboard — FIL A1 IHM

## Project Context

This repository contains a first-year engineering **FIL A1 IHM (Human–Computer Interaction)** project. The subject is an interface for managing and tracking projects.

The work follows a project-based, user-centered, participatory, iterative, and continuously evaluated approach. Students act as both users and designers of the system.

## Objective and Features

The application provides:

- project search, sorting, filtering, and progress tracking;
- project boards with tasks and Kanban columns;
- task editing, comments, deadlines, priorities, and assignees;
- team management and project-member assignment;
- overview and personal task views;
- confirmation dialogs, feedback toasts, and dark mode;
- local browser persistence without a backend.

## UX and IHM Design Process

The project follows an iterative user-centered design process:

1. **Activity analysis:** identify users, project-management needs, and the most important tasks.
2. **Questionnaire:** collect feedback and expectations from students and potential users.
3. **Brainstorming:** explore ideas for navigation, project views, task statuses, and interactions.
4. **Paper interfaces:** create and compare at least two low-fidelity interface proposals.
5. **Mockups:** transform the selected ideas into visual layouts using Angular and Tailwind concepts.
6. **Prototypes:** build interactive versions to test project navigation, task management, filters, and team actions.
7. **User testing:** observe users and experts completing representative tasks and collect their feedback.
8. **Iterations:** use test observations to improve usability, interface hierarchy, feedback, and terminology.
9. **Final code:** implement and validate the final demonstrator in Angular and TypeScript.

This process was repeated as a **design–test–improve** loop. Each iteration produced a tangible trace, such as a sketch, mockup, prototype, test observation, or source-code change.

## Angular Architecture

The project uses Angular 21 standalone components and separates responsibilities into small feature folders:

```text
src/app/
├── app.component.ts
├── core/services/          # Shared state and localStorage persistence
├── models/                 # Typed entities and filtering/sorting logic
├── shared/components/      # Reusable icons, toasts, and modals
└── features/
    ├── dashboard/
    ├── projects/
    ├── tasks/
    ├── users/
    ├── overview/
    └── my-tasks/
```

- `core/services` owns application state and browser storage.
- `models` defines typed project, task, user, filter, and UI structures.
- `shared/components` contains reusable interface elements.
- `features` contains independent screens for the main application areas.
- `app.component.ts` is the root shell; `src/main.ts` bootstraps the standalone application.

## Requirements

- Node.js 20.19 or newer
- npm

## Installation and Launch

From the project root:

```sh
npm install
npm run dev
```

Open the local URL printed by Angular CLI, normally:

```text
http://127.0.0.1:4200/
```

## Available Commands

```sh
npm run dev      # Development server
npm run build    # Production build in dist/browser
npm run lint     # ESLint validation
npm run test     # Vitest tests
npm run preview  # Serve the production build on port 4173
npm run build:pages # Create the optimized GitHub Pages output in docs/
npm run preview:pages # Preview the GitHub Pages output on port 4173
```

Build before preview:

```sh
npm run build
npm run preview
```

## GitHub Pages Deployment

Run the production Pages build with:

```sh
npm run build:pages
```

This creates the static site in `docs/`. The repository also includes `.github/workflows/deploy-pages.yml`, which builds and deploys the Angular app automatically after a push to `main`.

In the GitHub repository settings, open **Pages** and select **GitHub Actions** as the deployment source.

## Data and Deliverables

The application stores its data in browser `localStorage` using `projects`, `users`, `darkMode`, `dataVersion`, `tasks_<projectId>`, and `columns_<projectId>` keys. Data remains local to the current browser profile.

The repository includes the Angular source, documentation, configuration files, focused Vitest tests, and traces that can be extended with paper interfaces, prototypes, screenshots, and user-test observations.
