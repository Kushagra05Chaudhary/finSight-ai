<div align="center">

# 💹 FinSight AI
### Smart Personal Finance Management Platform

[![CI](https://github.com/your-org/finsight-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/finsight-ai/actions/workflows/ci.yml)
![Phase](https://img.shields.io/badge/Phase-1%20%E2%80%93%20Infrastructure-blueviolet)
![Stack](https://img.shields.io/badge/Stack-Django%20%7C%20React%20%7C%20PostgreSQL-informational)
![License](https://img.shields.io/badge/License-MIT-green)

> An AI-powered personal finance platform for tracking expenses, income, budgets, investments, and goals — with smart insights and automated reports.

</div>

---

## 🏗️ Architecture Overview

```
finsight-ai/
├── frontend/          React 18 + Vite 5   →  http://localhost:5173
├── backend/           Django 5 + DRF      →  http://localhost:8000
├── docker/postgres/   DB init scripts
├── docs/              Architecture & API docs
├── .github/workflows/ CI/CD pipelines
├── docker-compose.yml Full stack orchestration
└── .env.example       Safe environment template
```

---

## 🧰 Prerequisites

| Tool | Minimum Version |
|------|----------------|
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | 24+ |
| [Docker Compose](https://docs.docker.com/compose/) | v2 (bundled with Docker Desktop) |
| [Git](https://git-scm.com/) | 2.x |

> **Node.js / Python are NOT required on your host machine** — everything runs inside containers.

---

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/your-org/finsight-ai.git
cd finsight-ai
```

### 2. Copy environment files

```bash
# Root .env (PostgreSQL + shared config)
cp .env.example .env

# Backend .env (Django-specific)
cp backend/.env.example backend/.env

# Frontend .env (Vite API URL)
cp frontend/.env.example frontend/.env
```

> ⚠️ **Edit the `.env` files** — at minimum change `POSTGRES_PASSWORD` and `DJANGO_SECRET_KEY` before running.

### 3. Start all services

```bash
docker compose up --build
```

The first run will:
1. Pull/build all Docker images (~2–5 min on first run)
2. Start PostgreSQL and wait until it passes its health check
3. Run Django database migrations automatically
4. Start the Django dev server on port `8000`
5. Start the Vite dev server on port `5173`

### 4. Open the app

| Service | URL |
|---------|-----|
| **Frontend** (React) | http://localhost:5173 |
| **Backend** (Django API) | http://localhost:8000 |
| **Health check** | http://localhost:8000/api/health/ |
| **Django Admin** | http://localhost:8000/admin/ |

---

## 🛑 Stopping Services

```bash
# Stop containers (preserve data)
docker compose down

# Stop and REMOVE all volumes (wipes the database — use with caution!)
docker compose down -v

# Stop a single service
docker compose stop backend
```

---

## 🔧 Useful Developer Commands

```bash
# View logs for all services
docker compose logs -f

# View logs for a single service
docker compose logs -f backend

# Open a shell in the backend container
docker compose exec backend bash

# Run Django management commands
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py shell

# Open psql in the database container
docker compose exec db psql -U finsight_user -d finsight_db

# Rebuild a single service after code change
docker compose up --build backend
```

---

## 📁 Project Structure

```
backend/
├── config/                 Django project package (settings, urls, wsgi, asgi)
├── apps/
│   ├── authentication/     JWT auth (Phase 2)
│   ├── users/              User profiles (Phase 2)
│   ├── expenses/           Expense tracking (Phase 3)
│   ├── income/             Income records (Phase 3)
│   ├── transactions/       Unified ledger (Phase 3)
│   ├── budgets/            Budget planning (Phase 4)
│   ├── goals/              Savings goals (Phase 4)
│   ├── bills/              Bill reminders (Phase 5)
│   ├── investments/        Portfolio tracking (Phase 5)
│   ├── reports/            Analytics & exports (Phase 6)
│   ├── notifications/      Alerts & push (Phase 6)
│   └── ai/                 AI insights engine (Phase 7)
├── requirements/
│   ├── base.txt            Core dependencies
│   ├── development.txt     Dev extras
│   └── production.txt      Prod extras
├── static/                 Global static files
├── Dockerfile
└── entrypoint.sh           Wait → migrate → serve

frontend/
├── src/
│   ├── assets/             Images, icons, fonts
│   ├── components/         Shared UI components
│   ├── features/           Feature-sliced modules
│   ├── layouts/            Page shell / sidebar
│   ├── pages/              Route page components
│   ├── routes/             React Router config
│   ├── services/           Axios API clients
│   ├── store/              State management
│   ├── hooks/              Custom React hooks
│   └── utils/              Helper functions
├── public/
├── Dockerfile
└── vite.config.js
```

---

## 🗺️ Roadmap

| Phase | Description | Status |
|-------|-------------|--------|
| **1** | Infrastructure setup (Docker, Django, Vite) | ✅ Done |
| **2** | Authentication + User model | 🔜 Next |
| **3** | Transactions, Expenses & Income | 🔜 Planned |
| **4** | Budgets & Goals | 🔜 Planned |
| **5** | Bills & Investments | 🔜 Planned |
| **6** | Reports & Notifications | 🔜 Planned |
| **7** | AI Insights Engine | 🔜 Planned |

---

## 🔒 Security Notes

- **Never commit `.env` files** — they are listed in `.gitignore`
- Generate a strong `DJANGO_SECRET_KEY` (50+ random chars)
- Change `POSTGRES_PASSWORD` before any deployment
- `DJANGO_DEBUG=True` is only safe for local development

---

## 📄 License

MIT © FinSight AI Contributors
