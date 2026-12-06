# RateReplay — Historical Currency Exposure & Payment Decision Simulator

**Tagline:** *Understand your currency exposure. Compare your payment decisions.*

**Deployed Link:** https://ratereplay-frontend.vercel.app/

RateReplay is a full-stack financial simulation web application built for Indian small businesses (SMBs) that settle supplier invoices in US dollars (USD). It replays two historical payment dates against verified European Central Bank (ECB) reference rates from the Frankfurter API to quantify rupee cost differences, budget compliance, and historical USD-to-INR rate movements.

---

## Features

- **Side-by-Side Payment Scenario Comparison**: Compare the exact INR cost of a USD invoice across any two historical dates from `1999-01-04` onward.
- **Budget Impact Analysis**: Classify each scenario as **Within Budget**, **Over Budget**, or **Exactly on Budget**, and measure remaining headroom or overrun in INR.
- **Automated Exposure Insights**: Computes signed & absolute INR cost difference, percentage cost change, cheaper scenario, whether timing changed the budget outcome, and a dynamically generated explanation.
- **Transparent Weekend & Holiday Fallback**: Uses a strict backward-only `≤ 7` calendar day fallback policy when a date has no published rate, visibly disclosing both the requested date and effective rate date.
- **Interactive Historical Rate Chart**: Responsive Recharts USD-to-INR line chart highlighting both effective payment dates with custom tooltips and empty/loading states.
- **Precision Financial Math**: All backend calculations use Python `decimal.Decimal` with `ROUND_HALF_UP` to 2 decimal places for INR amounts.
- **Robust Validation & Error Handling**: Rejects non-positive amounts, identical dates, future dates, and oversized time-series ranges, and provides friendly retry guidance for upstream API timeouts.

---

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- Recharts
- Axios
- Lucide React

### Backend
- Python 3.12 + FastAPI
- Pydantic v2
- HTTPX (async client)
- Decimal arithmetic (`decimal.Decimal`)
- Pytest (unit & API integration tests)

### External Data
- [Frankfurter API](https://frankfurter.dev/) (European Central Bank historical reference exchange rates)

---

## Folder Structure

```text
ratereplay/
├── .gitignore
├── README.md
├── render.yaml
├── backend/
│   ├── .env.example
│   ├── config.py
│   ├── main.py
│   ├── requirements.txt
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── requests.py
│   │   └── responses.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── calculations.py
│   │   └── exchange_rates.py
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py
│       └── test_calculations.py
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vercel.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── ComparisonSection.jsx
        │   ├── ErrorBanner.jsx
        │   ├── ExchangeRateChart.jsx
        │   ├── Footer.jsx
        │   ├── HeroSection.jsx
        │   ├── InsightsPanel.jsx
        │   ├── InvoiceForm.jsx
        │   ├── MethodologySection.jsx
        │   ├── Navbar.jsx
        │   └── ScenarioCard.jsx
        └── utils/
            ├── formatters.js
            └── validation.js
```

---

## Local Setup Instructions

### 1. Backend Setup (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # or cp .env.example .env on macOS/Linux
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The backend will be available at `http://127.0.0.1:8000` (OpenAPI docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
copy .env.example .env   # or cp .env.example .env on macOS/Linux
npm run dev
```

The frontend will run at `http://localhost:5173`.

---

## Environment Variables

### Frontend (`frontend/.env`)
| Variable | Description | Local Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the FastAPI backend (no trailing slash) | `http://127.0.0.1:8000` |

### Backend (`backend/.env`)
| Variable | Description | Default |
|---|---|---|
| `ALLOWED_ORIGINS` | Comma-separated list of allowed CORS frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `ALLOWED_ORIGIN_REGEX` | Optional regex for matching preview origins (e.g. Vercel previews) | *(empty)* |
| `FRANKFURTER_BASE_URL` | Frankfurter v1 API base URL | `https://api.frankfurter.dev/v1` |
| `FRANKFURTER_TIMEOUT_SECONDS` | HTTP timeout for upstream rate requests | `10.0` |
| `MAX_TIMESERIES_DAYS` | Maximum allowed date span for `/api/timeseries` | `1826` |

---

## API Endpoint Documentation

### `GET /`
Returns basic service metadata and status.

### `GET /api/health`
Returns backend health status for monitoring and Render health checks.

```json
{
  "status": "healthy",
  "service": "RateReplay API",
  "data_provider": "Frankfurter API"
}
```

### `POST /api/compare`
Compares two historical payment dates for a USD invoice and INR budget.

**Request Body:**
```json
{
  "invoice_amount_usd": "10000",
  "payment_date_a": "2024-11-05",
  "payment_date_b": "2025-02-05",
  "budget_inr": "860000"
}
```

**Response (`200 OK`):**
Returns `scenario_a`, `scenario_b` (each with `requested_date`, `effective_date`, `used_fallback`, `fallback_days`, `fallback_note`, `exchange_rate`, `invoice_amount_usd`, `inr_cost`, `budget_inr`, `budget_difference`, `budget_status`), `insights` (`cost_difference_inr`, `absolute_cost_difference_inr`, `percentage_cost_difference`, `cheaper_scenario`, `budget_outcome_changed`, `explanation`), `data_source`, and `disclaimer`.

**Error Responses:**
- `422 Unprocessable Entity`: Invalid inputs, future dates, identical dates, or no published observation within the 7-day backward fallback window.
- `503 Service Unavailable`: Upstream Frankfurter API timeout or connectivity error.

### `GET /api/timeseries`
Query parameters: `start_date` (`YYYY-MM-DD`), `end_date` (`YYYY-MM-DD`).

Returns chronological USD-to-INR observations (`base`, `target`, `start_date`, `end_date`, `count`, `rates`). Rejects `start_date > end_date`, future dates, pre-`1999-01-04` dates, or ranges exceeding `MAX_TIMESERIES_DAYS` (`1826` days).

---

## Testing Instructions

Run the automated backend test suite from the repository root or `backend/`:

```bash
python -m pytest backend/tests -v
```

Tests cover currency conversion, positive/negative/exact-on-budget classification, scenario cost difference and narrative generation, weekend fallback logic (and blocking future rates), >7-day fallback rejection, input validation, upstream API timeouts, and end-to-end API routes.

---

## Deployment Instructions

### Backend on Render
1. Push this repository to GitHub.
2. In Render, create a **New Web Service** connected to your GitHub repo (or use `render.yaml` Blueprint).
3. Set **Root Directory** to `backend`.
4. **Build Command**: `pip install -r requirements.txt`
5. **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. **Health Check Path**: `/api/health`
7. Set environment variable `ALLOWED_ORIGINS` to your deployed Vercel URL (e.g., `https://ratereplay.vercel.app`).

### Frontend on Vercel
1. In Vercel, import the GitHub repository.
2. Set **Root Directory** to `frontend`.
3. **Framework Preset**: Vite (`npm run build`, output directory `dist`).
4. Add environment variable `VITE_API_BASE_URL` pointing to your deployed Render backend URL (e.g., `https://ratereplay-api.onrender.com`).
5. Deploy and verify `ALLOWED_ORIGINS` on Render includes the live Vercel domain.

---

## Financial Calculation Methodology

- **INR Invoice Cost** = `USD Invoice Amount × INR per USD Exchange Rate` (rounded half-up to 2 decimal places)
- **Budget Difference** = `INR Budget − INR Invoice Cost`
  - Positive (`> 0`): **Within Budget**
  - Negative (`< 0`): **Over Budget**
  - Zero (`= 0`): **Exactly on Budget**
- **Cost Difference** = `Scenario B INR Cost − Scenario A INR Cost`
  - Positive (`> 0`): Scenario B is more expensive (`Scenario A` is cheaper)
  - Negative (`< 0`): Scenario B is cheaper (`Scenario B` is cheaper)
  - Zero (`= 0`): Equal cost

### Missing-Date Fallback Policy
If no exchange-rate observation is published on a requested date (e.g., weekend or market holiday), RateReplay looks backward up to **7 calendar days** for the most recent preceding published observation. It never uses future dates as fallbacks and fails with a clear error if no observation exists within 7 days.

---

## Data-Source Disclaimer

Historical exchange rates are fetched from the [Frankfurter API](https://frankfurter.dev/), which publishes reference rates from the European Central Bank. RateReplay is a historical simulation tool for educational and financial exposure analysis only. It is **not** a live forex trading platform or a guaranteed bank remittance quotation tool, and calculations exclude bank FX spreads, wire/SWIFT fees, GST, and remittance charges.
