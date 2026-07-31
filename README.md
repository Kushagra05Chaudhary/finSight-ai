<div align="center">

# 💹 FinSight AI
### Smart Personal Finance Management Platform

[![CI](https://github.com/Kushagra05Chaudhary/finSight-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/Kushagra05Chaudhary/finSight-ai/actions/workflows/ci.yml)
![Phase](https://img.shields.io/badge/Phase-10%20%E2%80%93%20Production%20Ready-success)
![Stack](https://img.shields.io/badge/Stack-Django%20%7C%20React%20%7C%20PostgreSQL-informational)
![License](https://img.shields.io/badge/License-MIT-green)

> A production-ready, full-stack personal finance platform for expense tracking, income analytics, budgets, savings goals, recurring bill reminders, investment portfolios, net worth calculations, AI financial advisory, OCR receipt scanning, and platform administration.

</div>

---

## 📑 Table of Contents
1. [Key Features](#-key-features)
2. [Architecture Overview](#%EF%B8%8F-architecture-overview)
3. [Technology Stack](#-technology-stack)
4. [Quick Start (Docker)](#-quick-start-docker)
5. [Local Development (Without Docker)](#-local-development-without-docker)
6. [Environment Variables Reference](#-environment-variables-reference)
7. [API Documentation](#-api-documentation)
8. [Testing & Verification](#-testing--verification)
9. [Documentation Guides](#-documentation-guides)
10. [Known Limitations](#-known-limitations)
11. [License](#-license)

---

## ✨ Key Features

- **🔒 Authentication & Security**: JWT Authentication with 15-min access token rotation, 7-day refresh tokens, user profile management, password change, and secure cookie/HSTS production settings.
- **💸 Transaction Management**: Unified transaction ledger for tracking income and expenses with filtering, sorting, pagination, and category associations.
- **🏷️ Categories & Defaults**: Global default categories and custom user categories for both income and expense entries.
- **📊 Interactive Dashboard**: Real-time summary statistics, balance breakdowns, category spending pie charts, and monthly cash flow bar charts.
- **📈 Reports & Exports**: Period-based financial reporting with automated CSV and Excel report exports.
- **🎯 Budgets & Savings Goals**: Category monthly spending limits with visual threshold warnings (`Normal`, `Warning`, `Exceeded`) and savings goal contribution flows.
- **🔔 Bills & Reminders**: Recurring bill tracking with automated Celery background worker reminder notifications.
- **💼 Investments & Net Worth**: Portfolio tracking (Stocks, Mutual Funds, Crypto, Real Estate), asset allocation charts, performance history snapshots, and net-worth calculation (`Assets - Liabilities`).
- **🤖 AI Financial Advisor**: Conversational AI guidance using OpenAI (with graceful offline/disabled fallback handling).
- **🧾 Receipt Scanner**: Receipt image/PDF upload, OCR metadata extraction (merchant, date, total, line items), and 1-click confirmation into expenses.
- **🛡️ Admin Console**: Dedicated management console for platform user management (activate/deactivate, role updates), global default category management, user support feedback tickets, audit trail logs, system analytics, and platform report exports.

---

## 🏗️ Architecture Overview

```text
finSight-ai/
├── backend/                  Python 3.12 + Django 5 + DRF   →  http://localhost:8000
│   ├── apps/                 Modular feature applications (auth, transactions, investments, admin, etc.)
│   ├── config/               Modular settings (base.py, development.py, production.py) & URLs
│   └── requirements/         Environment requirements (base.txt, development.txt, production.txt)
├── frontend/                 React 18 + Redux Toolkit + Vite →  http://localhost:5173
│   ├── src/                  Lazy-loaded pages, components, Redux slices, API client
│   └── tests/                Vitest unit test suite
├── docs/                     System architectural, API, deployment & testing guides
├── .github/workflows/        GitHub Actions CI Pipeline
├── docker-compose.yml        Multi-container orchestrator (Backend, Frontend, Postgres, Redis, Celery)
└── README.md                 Master project documentation
```

---

## 🧰 Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Redux Toolkit, React Router v6, Recharts, Lucide Icons, Vanilla CSS Design System, Vitest, JSDOM |
| **Backend** | Python 3.12, Django 5.0, Django REST Framework 3.15, SimpleJWT, WhiteNoise, `drf-spectacular` |
| **Database** | PostgreSQL 16 (Production/Docker), SQLite (In-Memory Test Runner) |
| **Task Queue & Cache** | Celery 5.4, Redis 7 |
| **Containerization** | Docker, Docker Compose (Multi-stage non-root container builds) |

---

## 🚀 Quick Start (Docker)

### 1. Clone & Setup Environment

```bash
git clone https://github.com/Kushagra05Chaudhary/finSight-ai.git
cd finSight-ai

# Copy template environment file
cp .env.example .env
```

### 2. Launch Services

```bash
docker compose up --build
```

Docker Compose will build and orchestrate all 6 containerized services:
- **`finsight_db`**: PostgreSQL 16 Database
- **`finsight_redis`**: Redis Cache & Task Broker
- **`finsight_backend`**: Django REST API Server
- **`finsight_celery_worker`**: Celery Async Task Worker
- **`finsight_celery_beat`**: Celery Scheduled Task Beat
- **`finsight_frontend`**: Vite React Application

### 3. Service Endpoints

| Service | Local URL |
| :--- | :--- |
| **Frontend Application** | http://localhost:5173 |
| **Backend REST API** | http://localhost:8000/api/ |
| **Interactive Swagger API Docs** | http://localhost:8000/api/docs/ |
| **OpenAPI Schema (JSON)** | http://localhost:8000/api/schema/ |
| **Backend Health Check** | http://localhost:8000/api/health/ |
| **Django Admin** | http://localhost:8000/admin/ |

---

## 💻 Local Development (Without Docker)

### Backend Setup

```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate | On Unix: source venv/bin/activate
pip install -r requirements/base.txt

python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 📋 Environment Variables Reference

| Environment Variable | Default Value | Description |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `development` | Runtime environment (`development` or `production`). |
| `DJANGO_DEBUG` | `True` | Django debug mode flag. |
| `DJANGO_SECRET_KEY` | `django-insecure-...` | Secret key for cryptographic signing. |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | Allowed HTTP host headers. |
| `POSTGRES_DB` | `finsight_db` | PostgreSQL database name. |
| `POSTGRES_USER` | `finsight_user` | PostgreSQL user. |
| `POSTGRES_PASSWORD` | `finsight_pass` | PostgreSQL password. |
| `POSTGRES_HOST` | `db` | Database hostname or container service name. |
| `POSTGRES_PORT` | `5432` | Database connection port. |
| `CELERY_BROKER_URL` | `redis://redis:6379/0` | Celery Redis message broker URL. |
| `AI_ENABLED` | `False` | Enables OpenAI AI Advisor integration. |
| `OPENAI_API_KEY` | `""` | OpenAI API Secret Key. |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base API URL consumed by React frontend. |

---

## 📖 API Documentation

FinSight AI features automatically generated OpenAPI 3.0 specifications served interactively:

- **Swagger UI**: Visit `http://localhost:8000/api/docs/` in your browser to inspect endpoints, test requests interactively, and view request/response JSON schemas.
- For complete endpoint details, refer to [docs/api.md](docs/api.md).

---

## 🧪 Testing & Verification

### Running Backend Unit Tests (128 Tests)

```bash
cd backend
python manage.py test
```

### Running Frontend Unit Tests (Vitest)

```bash
cd frontend
npm run test
```

### Running Frontend Production Build

```bash
cd frontend
npm run build
```

---

## 📚 Documentation Guides

- [Architecture & System Design](docs/architecture.md)
- [API Catalog & Specifications](docs/api.md)
- [Production Deployment Guide](docs/deployment.md)
- [Testing & Verification Guide](docs/testing.md)

---

## ⚠️ Known Limitations

1. **AI Advisor Advice**: AI-generated suggestions are strictly informational and should not replace professional financial or tax counsel.
2. **Receipt OCR Fallback**: If no live OCR service provider key is configured, receipt extraction defaults gracefully to mock extraction.
3. **Investment Market Prices**: Investment asset values and profits are computed from purchase price and current value metrics entered by the user.

---

## 📄 License

MIT © FinSight AI Contributors
