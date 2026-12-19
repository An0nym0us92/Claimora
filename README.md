<div align="center">

# Claimora

### AI-assisted hospital revenue assurance and claim verification, before insurer submission.

Claimora checks hospital insurance claims with three layers: deterministic compliance rules (R01 to R06), an Isolation Forest anomaly model, and a Random Forest risk classifier. Every claim gets a clear 0 to 100 risk score, evidence cards, and a human reviewer decision.

[![CI](https://github.com/An0nym0us92/Claimora/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/An0nym0us92/Claimora/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)
[![Live app](https://img.shields.io/badge/Live%20app-claimora--five.vercel.app-6d7cff?logo=vercel&logoColor=white)](https://claimora-five.vercel.app)
[![Latest release](https://img.shields.io/github/v/release/An0nym0us92/Claimora)](https://github.com/An0nym0us92/Claimora/releases/latest)
[![React](https://img.shields.io/badge/React%2019-Vite%20%2B%20Tailwind-61DAFB?logo=react&logoColor=white)](frontend)
[![Express](https://img.shields.io/badge/Express%205-TypeScript-000000?logo=express&logoColor=white)](backend)
[![FastAPI](https://img.shields.io/badge/FastAPI-scikit--learn-009688?logo=fastapi&logoColor=white)](ai-service)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

**[Live app](https://claimora-five.vercel.app) · [Screenshots](#screenshots) · [What it does](#what-it-does) · [How verification works](#how-verification-works) · [Run locally](#run-locally) · [Deploy on Vercel](#deploy-on-vercel) · [Walkthrough](#testing-and-walkthrough) · [Known limitations](#known-limitations)**

</div>

---

**Try it now:** <https://claimora-five.vercel.app>

Demo login (public demo data only): `reviewer@claimora.demo` / `ClaimoraDemo2026!`

API health: <https://claimora-api.vercel.app/health> · Readiness: <https://claimora-api.vercel.app/ready> · AI health: <https://claimora-ai-green.vercel.app/health> · Releases: [An0nym0us92/Claimora/releases](https://github.com/An0nym0us92/Claimora/releases)

---

## Screenshots

|                              Sign in                              |                         Revenue integrity overview                          |
| :---------------------------------------------------------------: | :-------------------------------------------------------------------------: |
|           ![Sign in](docs/screenshots/01-login.png)               |              ![Dashboard](docs/screenshots/02-dashboard.png)                |
|                        **Claims register**                        |                        **Verification workspace**                           |
|          ![Claims register](docs/screenshots/03-claims.png)       |          ![Verification workspace](docs/screenshots/04-verification.png)    |
|                        **Revenue leakage**                        |                            **Patients**                                     |
|    ![Revenue leakage](docs/screenshots/05-revenue-leakage.png)    |               ![Patients](docs/screenshots/06-patients.png)                 |
|                          **Documents**                            |                          **Audit trail**                                    |
|          ![Documents](docs/screenshots/07-documents.png)          |             ![Audit trail](docs/screenshots/08-audit-trail.png)             |
|                          **Analytics**                            |                       **Model evaluation and metrics**                      |
|          ![Analytics](docs/screenshots/09-analytics.png)          |         ![Model evaluation](docs/screenshots/12-model-evaluation.png)       |
|                          **Settings**                             |                          **New claim intake**                               |
|           ![Settings](docs/screenshots/10-settings.png)           |              ![New claim intake](docs/screenshots/11-new-claim.png)         |

All screenshots were taken on the live deployment at 1440 x 900.

Walkthrough videos play directly in [Testing and walkthrough](#testing-and-walkthrough).

---

## What it does

| Area                | Highlights                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Overview**        | Live claim counts, verified and high-risk totals, rejection trend, recovery trend, anomaly categories and confidence distribution             |
| **Claims register** | Search, risk band filters (Low, Review, High), status filters, risk score column and reviewer triage links                                   |
| **Verification**    | Claim picker, 6-stage clinical encounter timeline, 0 to 100 confidence gauge, itemized evidence, AI verification run and reviewer decisions   |
| **Revenue leakage** | Unbilled procedure recovery and leakage breakdown across procedures                                                                          |
| **Patients**        | Patient directory linked to claims and encounter history                                                                                      |
| **Documents**       | Claim document checklist and file uploads for supporting evidence                                                                             |
| **Audit trail**     | History of reviewer actions, notes and claim decisions                                                                                        |
| **Analytics**       | Operational trends plus a model evaluation and ablation view                                                                                  |
| **Settings**        | Rule engine thresholds, risk bands, notifications and account preferences                                                                    |
| **API and AI**      | JWT auth with refresh cookies, role-based access, Zod validation, rate limits, FastAPI ML service with a rules-only fallback if AI is offline |

---

## How verification works

```
Final claim score (0 to 100) =
  Rules points (0 to 40)
+ ML risk points (0 to 35)
+ Anomaly points (0 to 25)
```

| Score    | Risk band | Result     | Action                                                   |
| :------: | :-------- | :--------- | :------------------------------------------------------- |
| 0 to 39  | **Low**   | `passed`   | Fast-track clearance for insurer submission              |
| 40 to 69 | **Review**| `warnings` | Goes to the human review queue                           |
| 70 to 100| **High**  | `failed`   | Mandatory audit before submission                        |

**Safety overrides:** a high-severity rule hit lifts the claim to at least `Review`. If the AI service is offline, the backend falls back to rules-only scoring and does not auto-clear the claim.

### Deterministic rules (R01 to R06)

| Rule  | Name                       | Category       | Severity | Points | Trigger                                                             |
| :---: | :------------------------- | :------------- | :------: | :----: | :------------------------------------------------------------------ |
| R01   | Missing diagnostic report  | Missing Docs   | High     | 25     | A billed diagnostic service has no clinical report on file          |
| R02   | Duplicate billing          | Duplicate-like | High     | 20     | The same item is billed more than once on the same date             |
| R03   | Amount out of benchmark    | Unusual Amount | Medium   | 15     | Billed amount is above the procedure ceiling plus 10% tolerance     |
| R04   | Billing gap                | Data Mismatch  | Medium   | 15     | A documented procedure was never billed on the invoice              |
| R05   | Date inconsistency         | Policy Issue   | Low      | 10     | Discharge precedes admission, or a service date is outside the stay |
| R06   | Missing mandatory document | Missing Docs   | Low      | 10     | A required file such as discharge summary or itemized bill is missing |

---

## Architecture

```mermaid
flowchart LR
    U["Browser: React 19 SPA"] -->|"HTTPS, JSON, JWT + refresh cookie"| API["Express 5 API"]
    API --> DB[("MongoDB Atlas")]
    API -->|"POST /anomaly and /ml-risk with X-Service-Token"| AI["FastAPI ML service"]
    AI --> M[("Isolation Forest + Random Forest joblib models")]
    subgraph Vercel
      U
      API
      AI
    end
```

- `frontend/` is a React 19 + Vite + Tailwind CSS single-page app. It reads `VITE_API_BASE_URL` and calls `<base>/api/v1/...`.
- `backend/` is an Express 5 + TypeScript API. It owns auth, RBAC, claims, reviewer workflow, audit logs and the hybrid score. On Vercel it runs as one serverless function in `backend/api/index.ts`.
- `ai-service/` is a FastAPI service with the trained scikit-learn models in `ai-service/models/`. It is deployed as its own Vercel Python function.

---

## Tech stack

| Layer        | Tools                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------- |
| **Frontend** | React 19, Vite, Tailwind CSS, TanStack Query, Recharts, React Router, TypeScript            |
| **Backend**  | Node.js 20+, Express 5, TypeScript (strict), Mongoose, Zod, Helmet, bcryptjs, JWT, Multer    |
| **AI**       | Python 3.13, FastAPI, scikit-learn (Isolation Forest, Random Forest), pandas, NumPy, joblib  |
| **Data**     | MongoDB Atlas (M0 free tier in the live demo)                                                |
| **Deploy**   | Vercel: static frontend, serverless Express API, Python AI function                          |
| **Tests**    | Node test runner + Supertest, pytest, Postman/Newman, GitHub Actions CI                      |

---

## Run locally

You need Node.js 20 or newer, Python 3.10 or newer, and a MongoDB connection string (local MongoDB or Atlas).

### 1. Environment files

Copy each example file and fill in your own values. Never commit real `.env` files.

```bash
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env
cp frontend/.env.example frontend/.env
```

Key values:

- `backend/.env`: `MONGODB_URI`, two different 32+ character `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`, `AI_SERVICE_TOKEN`, `DEMO_USER_PASSWORD`.
- `ai-service/.env`: the same `AI_SERVICE_TOKEN`, `MODELS_DIR=./models`.
- `frontend/.env`: `VITE_API_BASE_URL=http://localhost:5000` (no `/api/v1` suffix).

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. AI service (port 8000)

```bash
cd ai-service
python -m venv .venv
source .venv/bin/activate      # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m training.train_models  # optional: models are already committed in ai-service/models
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Backend and seed data (port 5000)

```bash
cd backend
npm install
npm run seed
npm run dev
```

### 4. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>, or check `curl http://localhost:5000/ready` and expect `"aiService":"connected"`.

---

## Demo accounts

| Role                   | Email                    | Password            |
| ---------------------- | ------------------------ | ------------------- |
| Medical auditor        | `reviewer@claimora.demo` | `ClaimoraDemo2026!` |
| Revenue integrity lead | `admin@claimora.demo`    | `ClaimoraDemo2026!` |

The live demo uses the public password above on purpose. The seed script takes its password from `DEMO_USER_PASSWORD`; set that variable before seeding if you want a different password. All demo data is synthetic and uses the non-deliverable `.demo` domain.

---

## Deploy on Vercel

The live demo uses three Vercel projects. Each one deploys from this single repository with its own root directory.

| Project        | Root directory | Production URL                         | Notes                                                                |
| -------------- | -------------- | -------------------------------------- | -------------------------------------------------------------------- |
| `claimora`     | `frontend/`    | <https://claimora-five.vercel.app>     | `frontend/vercel.json` rewrites routes to `index.html`               |
| `claimora-api` | `backend/`     | <https://claimora-api.vercel.app>      | `backend/vercel.json` rewrites all paths to `api/index.ts`           |
| `claimora-ai`  | `ai-service/`  | <https://claimora-ai-green.vercel.app> | `ai-service/vercel.json` includes `models/**` in the Python function |

**Backend environment variables (production):** `NODE_ENV=production`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN=15m`, `JWT_REFRESH_EXPIRES_IN=7d`, `CLIENT_URL`, `CORS_ORIGINS`, `UPLOAD_DIR=/tmp/uploads`, `MAX_UPLOAD_MB=10`, `AI_SERVICE_URL`, `AI_SERVICE_TOKEN`, `AI_TIMEOUT_MS=5000`, `DEMO_USER_PASSWORD`, `LOG_LEVEL=info`.

**AI environment variables:** `AI_SERVICE_TOKEN`, `MODELS_DIR=models`, `LOG_LEVEL=info`.

**Frontend environment variables:** `VITE_API_BASE_URL=https://claimora-api.vercel.app`, `VITE_APP_NAME=Claimora`.

Notes:

- Set `CLIENT_URL` and `CORS_ORIGINS` to the exact frontend URL. Production refresh cookies use `SameSite=None; Secure`, so the frontend and API can run on different Vercel domains.
- In MongoDB Atlas, allow network access from Vercel (`0.0.0.0/0`) and create a database user with read/write access on the `claimora` database.
- Seed Atlas once with `MONGODB_URI=<atlas-uri> NODE_ENV=development DEMO_USER_PASSWORD=<password> npm run seed:reset` from `backend/`.

---

## Testing and walkthrough

### App walkthrough (38 s)

[![App walkthrough](docs/walkthrough.gif)](docs/walkthrough.webm)

Sign in, scan the revenue integrity overview, open the claims register, run AI verification on a claim, switch to model evaluation and return to the dashboard.

Full-quality video: [docs/walkthrough.webm](docs/walkthrough.webm)

### Verification and audit walkthrough (26 s)

[![Verification walkthrough](docs/walkthrough-verification.gif)](docs/walkthrough-verification.webm)

Open the verification workspace, select a high-risk claim, run AI verification, then review revenue leakage and the audit trail.

Full-quality video: [docs/walkthrough-verification.webm](docs/walkthrough-verification.webm)

The GIF previews play directly in this README. The full-quality WebM videos are linked above and attached to the [latest release](https://github.com/An0nym0us92/Claimora/releases/latest).

### Automated checks

```bash
# Backend: build + 17 unit and API integration tests
cd backend && npm run build && npm test

# Frontend: lint + production build
cd frontend && npm run lint && npm run build

# AI service: 25 pytest tests
cd ai-service && pytest tests/ -v

# Postman/Newman API collection (10 requests)
cd backend && npm run test:postman -- --env-var "demoPassword=$DEMO_USER_PASSWORD"
```

GitHub Actions (`.github/workflows/ci.yml`) runs backend build and tests, frontend lint and build, and AI model training and tests on every push and pull request.

---

## Repository layout

```
Claimora/
├── frontend/          React 19 + Vite + Tailwind CSS app, Vercel config
├── backend/           Express 5 + TypeScript API, api/index.ts serverless entry, tests, Postman assets
├── ai-service/        FastAPI ML service, training pipeline, committed joblib models, tests
├── data/samples/      Sample billing, diagnostics and procedure CSV files
├── sample_documents/  Synthetic sample clinical documents
├── docs/              screenshots/, walkthrough.gif, walkthrough.webm and second walkthrough clip
└── .github/workflows/ CI pipeline
```

---

## Known limitations

- **OCR is a stub:** `POST /extract` on the AI service returns a contract-shaped mock response. No real OCR engine is bundled; uploaded document metadata and manual review drive the workflow.
- **ML metrics are synthetic:** the models are trained on generated data based on Indian procedure cost baselines. High scores on that data do not prove real-world hospital performance. Validate on real, de-identified data before production use.
- **Some charts use illustrative series:** analytics and overview charts combine live MongoDB counts with baseline demo series for layout and trend display.
- **MongoDB is required for the deployed API:** local integration tests can fall back to `mongodb-memory-server`, but the live demo requires a reachable `MONGODB_URI`. If the database is unreachable, the Vercel API returns HTTP 503.
- **No autonomous decisions:** rules and model scores are decision support only. Every final action is recorded by an authenticated human reviewer.

---

## Ethical AI and data notes

1. **Synthetic training data:** models are trained on calibrated synthetic claims because real patient claim data is protected under India's DPDP Act and HIPAA.
2. **Fictional demo records:** all patient, clinician, hospital, insurer and policy details in this repository are fictional examples for demonstration. No real patient health information is included.
3. **Human in the loop:** Claimora does not deny claims or accuse anyone of fraud by itself. It shows explainable signals to accredited hospital auditors.

---

## License

MIT. See [LICENSE](LICENSE).
