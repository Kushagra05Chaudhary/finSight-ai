# FinSight AI — Testing & Verification Guide

This guide details how to execute unit tests, integration checks, and code quality verification for both backend and frontend.

---

## 1. Backend Testing

The backend test suite covers authentication, ownership isolation, transactions, budgets, goals, bills, investments, AI Advisor, receipt scanner, and admin management.

### Running Backend Tests (Local Environment)

```bash
cd backend
python manage.py test
```

### Running Backend Tests (Docker Environment)

```bash
docker-compose exec backend python manage.py test
```

### Generating Coverage Reports

```bash
cd backend
coverage run manage.py test
coverage report
coverage html
```

---

## 2. Frontend Testing

The frontend uses **Vitest**, **React Testing Library**, and **JSDOM** for component and unit testing.

### Running Frontend Tests

```bash
cd frontend
npm run test
```

### Running Production Build Verification

```bash
cd frontend
npm run build
```

---

## 3. Continuous Integration Pipeline (GitHub Actions)

Every push or pull request to `main`, `master`, `user`, or `ghost` automatically triggers `.github/workflows/ci.yml` which executes:
- Django System Check (`python manage.py check`)
- Backend Test Suite (`python manage.py test`)
- Frontend Unit Tests (`npm run test`)
- Vite Production Build (`npm run build`)
