# SpendWise — Full-Stack Personal Finance Application

SpendWise is a full-stack personal finance management web application built with **React, TypeScript, Vite, Tailwind CSS, Recharts** on the frontend and **Python, FastAPI, Pydantic, SQLAlchemy, and SQLite** on the backend.

It replaces static mock data with a relational SQLite ledger where every balance, monthly spending chart, category breakdown, budget alert, and financial report is dynamically computed from persisted database records.

---

## Features

- **Financial Dashboard**
  - Live summary cards for **Total Balance**, **Total Income**, **Total Expenses**, **Monthly Income**, **Monthly Spending**, and **Savings Summary** (with savings rate and month-over-month comparison).
  - Interactive **Monthly Income vs. Expenses** bar chart (`6M` / `12M` toggle) powered by Recharts.
  - **Expense Breakdown by Category** donut chart with category percentages.
  - **Budget Overview** and **Recent Transactions** with quick edit/delete actions.
- **Transaction Management**
  - Add, edit, and delete income and expense transactions with client-side and server-side validation (`amount > 0`, category-type matching).
  - Search by title, description, category, or payment method.
  - Filter by transaction type (`income` / `expense`), category, and custom date range.
  - Sort by date, amount, title, or category.
- **Budget Management**
  - Create, edit, and delete monthly category-wise budgets (`YYYY-MM`).
  - Real-time tracking of amount spent, remaining budget, and percentage consumed.
  - Threshold warnings at **80%+** usage and exceeded alerts above **100%**.
- **Reports & Analytics**
  - Date-range-filtered financial reports showing period income, expenses, net savings, and savings rate.
  - Income vs. expense comparison, monthly savings trend area chart, category spending breakdown, and top expenses list.
- **User Experience**
  - Responsive desktop sidebar and mobile navigation drawer.
  - Loading states, empty states, error banners with retry, toast notifications, and confirmation dialogs before destructive actions.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons |
| Backend | Python 3.11+, FastAPI, Pydantic v2, Uvicorn |
| Database | SQLAlchemy 2.x ORM with SQLite (`spendwise.db`) |
| Testing & Linting | Pytest, HTTPX (`TestClient`), oxlint, TypeScript `tsc -b` |

---

## Folder Structure

```text
spend/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── seed.py
│   │   ├── routers/
│   │   │   ├── budgets.py
│   │   │   ├── categories.py
│   │   │   ├── dashboard.py
│   │   │   ├── reports.py
│   │   │   └── transactions.py
│   │   └── services/
│   │       └── finance.py
│   └── tests/
│       └── test_api.py
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── index.css
        ├── main.tsx
        ├── api/
        │   └── client.ts
        ├── types/
        │   └── finance.ts
        ├── utils/
        │   └── formatters.ts
        └── components/
            ├── budgets/
            │   └── BudgetModal.tsx
            ├── common/
            │   ├── ConfirmDialog.tsx
            │   └── ToastStack.tsx
            ├── dashboard/
            │   ├── BudgetOverviewCard.tsx
            │   ├── ExpenseBreakdownCard.tsx
            │   ├── MonthlySpendingChart.tsx
            │   ├── RecentTransactions.tsx
            │   ├── SummaryCard.tsx
            │   └── SummaryCardsGrid.tsx
            ├── layout/
            │   ├── Header.tsx
            │   └── Sidebar.tsx
            ├── transactions/
            │   └── TransactionModal.tsx
            └── views/
                ├── BudgetsView.tsx
                ├── DashboardView.tsx
                ├── ReportsView.tsx
                └── TransactionsView.tsx
```

---

## Installation & Setup

### Prerequisites
- **Node.js** 18+ (tested on v24.19.0)
- **Python** 3.11+

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Optional environment configuration:
```powershell
Copy-Item .env.example .env
```

Start the FastAPI server:
```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend Setup

In a second terminal:
```powershell
cd frontend
npm install
```

Optional environment configuration:
```powershell
Copy-Item .env.example .env
```

Start the Vite development server:
```powershell
npm run dev
```

Open the application at `http://localhost:5173`.

---

## API Documentation

FastAPI automatically generates interactive OpenAPI documentation:
- **Swagger UI:** `http://127.0.0.1:8000/docs`
- **ReDoc:** `http://127.0.0.1:8000/redoc`

### Core Endpoints

- `GET /api/health` — Service health check
- `GET /api/categories` — List income and expense categories
- `GET /api/transactions` — List transactions with `search`, `type`, `category_id`, `start_date`, `end_date`, `sort_by`, and `sort_order`
- `POST /api/transactions` — Create a transaction (`amount > 0`)
- `GET /api/transactions/{id}` — Retrieve a single transaction
- `PUT /api/transactions/{id}` — Update a transaction
- `DELETE /api/transactions/{id}` — Delete a transaction
- `GET /api/income`, `POST /api/income` — List or create income entries
- `GET /api/expenses`, `POST /api/expenses` — List or create expense entries
- `GET /api/budgets?month=YYYY-MM` — List monthly budgets with computed spending & alert status
- `POST /api/budgets` — Create a monthly category budget
- `PUT /api/budgets/{id}` — Update a budget
- `DELETE /api/budgets/{id}` — Delete a budget
- `GET /api/dashboard/summary?month=YYYY-MM` — Aggregated dashboard metrics, trend data, breakdown, and recent activity
- `GET /api/reports?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD` — Date-range financial analytics

---

## Database Design

SpendWise uses **SQLite** (`backend/spendwise.db`) managed by **SQLAlchemy** with four tables:
1. **`categories`**: Stores income/expense categories (`id`, `name`, `type`, `color`).
2. **`transactions`**: Stores ledger entries (`id`, `title`, `amount`, `type`, `category_id` FK -> `categories.id`, `date`, `payment_method`, `description`, timestamps) with DB check constraints (`amount > 0`).
3. **`budgets`**: Stores monthly category limits (`id`, `category_id` FK -> `categories.id`, `month`, `amount_limit`, timestamps) with a unique constraint on `(category_id, month)`.
4. **`app_state`**: Records initial first-boot seeding (`initial_seed_v1`) so starter sample data is populated once on a new database and never overwrites user edits or deletions across restarts.

All dashboard totals, budget progress, and report breakdowns are computed dynamically from `transactions` and `budgets` queries rather than stored as independent hardcoded summary columns.

---

## Running Tests & Checks

### Backend Tests
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Lint & Production Build
```powershell
cd frontend
npm run lint
npm run build
```
