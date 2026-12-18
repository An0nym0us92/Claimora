# Claimora Frontend

React 19 + TypeScript + Vite + Tailwind CSS client for **Claimora**, an AI-assisted hospital revenue-assurance and claim-verification platform. It provides the reviewer-facing dashboards, claims register, claim intake wizard, verification workspace, review queue, revenue leakage view, patients, documents, audit trail, analytics and settings.

## Scripts

Run from the `frontend/` directory:

| Command | Description |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the Vite dev server on `http://localhost:5173` |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |

## Configuration

Copy `.env.example` to `.env` and adjust if your backend is not on the default port:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_NAME=Claimora
```

Do not place secrets in `VITE_` variables — they are embedded in the browser bundle.

## Application Map

- `src/lib/api/` — Axios client with in-memory access token, silent refresh flow and token store
- `src/context/` — authentication, theme (light/dark/system presets) and demo-mode contexts
- `src/components/` — application shell, navigation, auth guard and shared UI primitives
- `src/features/` — pages for dashboard, claims, verification, review, leakage, patients, documents, audit trail, analytics, settings and auth
- `src/styles/` — Tailwind entry point and design tokens

## Notes

- The frontend expects the backend API (port 5000) and, for online scoring, the AI service (port 8000). Start MongoDB, the AI service and the backend first.
- `loginAsDemo` uses the intentionally public local demo credential documented in the root README; never reuse it outside an isolated local demo.
- All patient, clinician, hospital and insurer names shown in the UI and sample files are fictional demo data.

See the root [README](../README.md) for architecture, API reference, full setup instructions and known limitations.
