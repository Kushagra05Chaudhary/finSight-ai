# FinSight AI — API Documentation

## 1. Overview & Interactive OpenAPI Docs

FinSight AI provides a RESTful API powered by Django REST Framework and OpenAPI 3.0 via `drf-spectacular`.

Interactive Swagger UI documentation is served directly from the application:
- **Swagger UI**: `/api/docs/`
- **OpenAPI Schema (JSON/YAML)**: `/api/schema/`
- **Health Check**: `/api/health/`

---

## 2. Authentication Header

All protected endpoints require a JWT Bearer token in the `Authorization` request header:

```http
Authorization: Bearer <your_access_token>
```

Tokens are obtained via `/api/auth/login/` and refreshed via `/api/auth/token/refresh/`.

---

## 3. Standardized Error Response Format

Errors returned by the API follow a consistent JSON structure:

```json
{
  "detail": "Error description or field validation messages."
}
```

---

## 4. API Endpoints Catalog

### Authentication (`/api/auth/`)
- `POST /api/auth/register/` — Register a new user account.
- `POST /api/auth/login/` — Authenticate user & return JWT tokens.
- `POST /api/auth/token/refresh/` — Refresh access token.
- `POST /api/auth/logout/` — Blacklist refresh token & log out.
- `GET /api/auth/profile/` — Fetch current user profile.
- `PATCH /api/auth/profile/` — Update user profile details.
- `POST /api/auth/change-password/` — Change user password.

### Categories (`/api/categories/`)
- `GET /api/categories/` — List default and custom user categories.
- `POST /api/categories/` — Create a custom category.
- `PATCH /api/categories/{id}/` — Update a category.
- `DELETE /api/categories/{id}/` — Delete a custom category.

### Income & Expenses (`/api/income/`, `/api/expenses/`, `/api/transactions/`)
- `GET /api/income/`, `POST /api/income/` — Income CRUD.
- `GET /api/expenses/`, `POST /api/expenses/` — Expense CRUD.
- `GET /api/transactions/` — Unified financial transaction history.

### Dashboard & Reports (`/api/dashboard/`, `/api/reports/`)
- `GET /api/dashboard/summary/` — Aggregated monthly balance, income, expense, budgets, and goals summary.
- `GET /api/reports/summary/` — Period-wise financial summary.
- `GET /api/reports/export/` — Export financial report as CSV or Excel.

### Budgets & Savings Goals (`/api/budgets/`, `/api/goals/`)
- `GET /api/budgets/`, `POST /api/budgets/` — Monthly category budget limits.
- `GET /api/goals/`, `POST /api/goals/` — Savings goals and progress metrics.
- `POST /api/goals/{id}/contribute/` — Add a contribution to a savings goal.

### Bills & Reminders (`/api/bills/`)
- `GET /api/bills/`, `POST /api/bills/` — Recurring bill tracking and payment status.
- `POST /api/bills/{id}/pay/` — Mark a bill as paid.

### Investments & Net Worth (`/api/investments/`, `/api/net-worth/`)
- `GET /api/investments/` — Investment portfolio holdings.
- `GET /api/investments/summary/` — Portfolio total value, profit/loss, return %.
- `GET /api/investments/allocation/` — Asset allocation breakdown.
- `GET /api/investments/performance/` — Portfolio growth performance history.
- `GET /api/net-worth/` — Net worth calculation (`Assets - Liabilities`).

### AI Advisor & Receipt Scanner (`/api/ai/`, `/api/receipts/`)
- `POST /api/ai/chat/` — Send financial advisory query to AI Advisor.
- `GET /api/ai/chats/` — Retrieve past AI chat sessions.
- `POST /api/receipts/upload/` — Upload receipt image/PDF for OCR scanning.
- `POST /api/receipts/{id}/confirm/` — Confirm extracted receipt data into an expense.

### Admin Console (`/api/admin/`, `/api/feedback/`)
- `GET /api/admin/users/` — Platform user management (Admin only).
- `POST /api/admin/users/{id}/activate/`, `deactivate/` — User account status controls.
- `PATCH /api/admin/users/{id}/update/` — Promote/demote user roles.
- `GET /api/admin/categories/` — System-wide default categories management.
- `GET /api/admin/analytics/overview/` — System-wide analytics overview.
- `GET /api/admin/audit-logs/` — Immutable system audit log trail.
- `GET /api/admin/reports/export/` — Export platform system report.
- `POST /api/feedback/` — Submit user feedback or support ticket.
