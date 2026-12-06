# EstateFlow — Frontend

EstateFlow is a real estate lead management system (Mini CRM) for capturing property enquiries, managing the sales pipeline, recording customer interactions and monitoring lead performance. The frontend provides a responsive interface backed by the EstateFlow REST API.

## Technology stack

- React 19, TypeScript and Vite 8
- Material UI (MUI), MUI Icons, Emotion and MUI X Charts
- React Router DOM — client-side routing
- TanStack Query — server state, caching and mutations
- Axios — HTTP communication
- React Hook Form, Zod and Hook Form Resolvers — form management and validation

## Implemented features

- **Dashboard:** total leads, status counts, conversion rate, leads-by-source bar chart and status distribution donut chart. All metrics are retrieved from the backend.
- **Lead management:** create, view, edit and delete leads; update status from the listing or details page; confirm destructive actions.
- **Lead directory:** search by name or phone, filter by source and status, sort by creation date or budget, and paginate using server-side queries.
- **Lead details:** view contact and property information, status and timestamps; add and retrieve notes in reverse chronological order.
- **Bulk lead import:** download an Excel template, select or drag and drop an `.xlsx` file, review validation errors and potential duplicates, optionally include valid duplicates, confirm insertion and review actual outcomes. Supports CSV downloads of validation and result reports.
- **User experience:** reusable forms, field-level validation, loading and empty states, error feedback, snackbar notifications and responsive layouts. Budgets are displayed in INR.

## Prerequisites

- Node.js 24 LTS recommended, or a Node.js version supported by the installed Vite release.
- npm and a running EstateFlow backend connected to a seeded MongoDB database.

## Installation and setup

Run the following commands from the frontend project folder:

```bash
npm install
```

Create a `.env` file in the frontend root using `.env.example` as a reference. On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the API URL:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL, including `/api/v1`. Defaults to the local API URL shown above if not configured. |

Vite exposes `VITE_` variables to browser code. Do not put database credentials, tokens or other secrets in this file. The backend's `CLIENT_ORIGIN` must allow the frontend origin.

## Development and production build

```bash
npm run dev       # Start the Vite development server
npm run build     # Type-check and generate the production build
npm run preview   # Serve the generated build locally
```

Open `http://localhost:5173` during development (or the URL printed by Vite). The backend is expected at `http://localhost:5000/api/v1` by default.

The production output is generated in `dist/`. Set `VITE_API_BASE_URL` to the deployed API URL before building. A production static host must serve `index.html` for client-side routes; `vercel.json` includes this rewrite for Vercel. The preview command is for local build verification, not a production hosting server.

## Application routes

| Route | Description |
| --- | --- |
| `/` | Redirects to the dashboard |
| `/dashboard` | Lead metrics and charts |
| `/leads` | Lead listing, filters and bulk import |
| `/leads/new` | Create lead form |
| `/leads/details` | Selected lead information and notes |
| `/leads/edit` | Edit selected lead |

The details and edit routes receive `leadId` through React Router navigation state. Missing or invalid state redirects to `/leads`. These pages are not independently bookmarkable for a specific lead, and hiding IDs in frontend URLs is not a security mechanism.

## Folder structure

```text
src/
├── api/                     # http.ts, lead.api.ts, lead-import.api.ts
├── components/
│   ├── common/              # Dialogs, page states, headers and notifications
│   ├── dashboard/           # KpiCard.tsx
│   └── leads/               # LeadForm, LeadTable, LeadFilters, NotesPanel,
│                            # StatusSelect and LeadImportDialog
├── constants/               # lead.ts — supported lead values
├── hooks/                   # Query/mutation hooks, debounce and listing state
├── layouts/                 # AppLayout.tsx
├── pages/                   # DashboardPage, LeadsPage, LeadDetailsPage,
│                            # LeadFormPage
├── routes/                  # AppRoutes.tsx
├── schemas/                 # lead.ts — Zod form validation
├── theme/                   # theme.ts — shared MUI theme
├── types/                   # lead.ts, lead-import.ts
├── utils/                   # format.ts, import-download.ts
├── App.tsx                  # Application providers
├── index.css                # Global styles
└── main.tsx                 # React entry point
```

## Performance and implementation decisions

- Search input is debounced by 400 ms to reduce unnecessary API requests.
- Search, filtering, sorting and pagination are performed by the backend; the frontend does not fetch the entire lead collection.
- TanStack Query uses structured query keys, a 30-second stale time and previous-data placeholders during listing transitions. Query functions forward cancellation signals to Axios.
- Lead mutations update or invalidate affected caches. Bulk import invalidates listing and dashboard queries on settlement, including potentially partial imports. Automatic mutation retries are disabled.
- Route-level lazy loading and Suspense reduce the initial JavaScript workload.
- Shared listing context preserves filters when navigating between lead pages; pagination is corrected after deletions when necessary.
- Import preview and result tables are paginated locally. Spreadsheet parsing and bulk insertion are handled by the backend rather than the browser.

## Demo workspace

The application uses the backend's seeded demo user. Login and individual user authentication are not implemented. Use fictional customer records only.
