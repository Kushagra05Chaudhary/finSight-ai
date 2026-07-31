# FinSight AI — Architecture & System Design Document

## 1. System Overview

FinSight AI is a full-stack personal finance platform built with Django REST Framework (backend) and React + Redux Toolkit (frontend). It provides automated income/expense tracking, budget goal management, bill reminders, investment portfolio analytics, AI-powered financial advising, receipt OCR scanner integration, and admin platform management.

---

## 2. Technical Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Redux Toolkit, React Router v6, Recharts, Lucide Icons, Vanilla CSS Design System, Vitest |
| **Backend** | Python 3.12, Django 5.0, Django REST Framework 3.15, SimpleJWT (Token Auth), WhiteNoise |
| **Database** | PostgreSQL 16 (Production/Docker), SQLite (Test Runner In-Memory) |
| **Async & Tasks** | Celery 5.4, Redis 7 (In-Memory Cache & Message Broker) |
| **API Schema** | OpenAPI 3.0 via `drf-spectacular`, Swagger UI |
| **Containerization** | Docker, Docker Compose, Multi-stage builds |

---

## 3. Directory Layout & Application Structure

```text
finSight-ai/
├── backend/
│   ├── apps/
│   │   ├── admin_panel/    # Platform analytics, audit logs, feedback, user management
│   │   ├── ai/             # OpenAI financial advice integration & chat history
│   │   ├── authentication/ # Registration, JWT login, profile, password management
│   │   ├── bills/          # Bill tracking, due dates, Celery reminder worker
│   │   ├── budgets/        # Budget limits, monthly spending thresholds & warnings
│   │   ├── categories/     # Default & user-custom income/expense categories
│   │   ├── expenses/       # Expense tracking & linking to receipts/transactions
│   │   ├── goals/          # Savings goals, progress metrics & contributions
│   │   ├── income/         # Income tracking & source breakdown
│   │   ├── investments/    # Investment portfolio, net-worth calculations, snapshots
│   │   ├── notifications/  # In-app notification center
│   │   ├── receipts/       # OCR receipt scanner, file upload, image processing
│   │   ├── reports/        # Monthly summary aggregations & CSV/Excel exporter
│   │   ├── transactions/   # Unified financial transaction ledger
│   │   └── users/          # Custom User model & role choices (User/Admin)
│   ├── config/
│   │   ├── exceptions.py   # Global DRF exception handler & 500 error sanitizer
│   │   ├── settings/       # Modular settings (base.py, development.py, production.py)
│   │   └── urls.py         # Root URL routing, Swagger UI, health checks
│   ├── Dockerfile
│   └── entrypoint.sh
├── frontend/
│   ├── src/
│   │   ├── components/     # Shared UI components, modals, ErrorBoundary
│   │   ├── layouts/        # DashboardLayout, AdminLayout
│   │   ├── pages/          # Dashboard, Admin, Investments, Receipts, AI, etc.
│   │   ├── routes/         # AppRoutes, ProtectedRoute, AdminRoute (Lazy loaded)
│   │   ├── services/       # Axios API client, authService, adminService, etc.
│   │   ├── store/          # Redux Toolkit store & feature slices
│   │   └── tests/          # Vitest frontend unit test suite
│   ├── Dockerfile
│   └── vite.config.js
├── docs/                   # System documentation (architecture, API, deployment, testing)
├── .github/workflows/      # GitHub Actions CI pipeline
└── docker-compose.yml      # Multi-container service orchestrator
```

---

## 4. Database Schema & Data Models

- **User**: Extends `AbstractUser`. Includes `email` (primary identifier), `full_name`, `role` (`user`, `admin`), `is_active`, and `is_staff`.
- **Category**: Custom or system-default categories categorized by `type` (`income` or `expense`).
- **Income & Expense**: Individual financial records linked to user and category. Automatically synchronized with `Transaction` ledger via Django signals.
- **Transaction**: Central transaction ledger tracking all financial flow.
- **Budget**: User spending limits bound to a specific category and month.
- **SavingsGoal**: Target savings goals with target amount, current saved balance, deadline, and contribution flow.
- **Bill**: Recurring bills and due dates with automated Celery reminder notifications.
- **Investment & PortfolioSnapshot**: Investment holdings (Stocks, Mutual Funds, Crypto, Real Estate) and daily portfolio snapshot metrics.
- **AIChat & AIMessage**: Financial advisor query history and conversational messages.
- **Receipt**: Uploaded receipt images, processing status (`uploaded`, `extracted`, `confirmed`, `failed`), extracted JSON metadata, and linked expense.
- **Feedback & AuditLog**: User support tickets and immutable system audit log records.

---

## 5. Security & Ownership Architecture

- **Token Authentication**: SimpleJWT Bearer tokens with 15-minute access lifetime and 7-day refresh token rotation.
- **User Ownership Isolation**: Every data query filters strictly by `user=request.user` to prevent horizontal privilege escalation.
- **Admin Access Control**: Admin endpoints use `IsAdminUser` permission checking `role == 'admin' or is_staff or is_superuser`.
- **File Upload Protection**: Max 5MB file upload limit and MIME-type restrictions (JPEG, PNG, WEBP, PDF).
- **Environment Isolation**: Production settings enforce secure HTTPS cookies, HSTS headers, and sanitized error responses.
