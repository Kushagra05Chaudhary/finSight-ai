# FinSight AI — Production Deployment Guide

This guide details step-by-step instructions for deploying FinSight AI to cloud providers.

---

## Recommended Cloud Hosting Architecture

- **Frontend**: Vercel or Netlify
- **Backend API**: Render, Railway, or AWS App Runner
- **Database**: Managed PostgreSQL (Supabase, Neon, ElephantSQL, or Render Postgres)
- **Cache & Queue**: Managed Redis (Upstash or Render Redis)
- **Storage**: AWS S3 or Cloudinary (for uploaded receipt images and avatars)

---

## 1. Backend Deployment (Render / Railway)

### Step 1: Environment Variables Setup
Configure the following environment variables in your hosting provider's dashboard:

```env
ENVIRONMENT=production
DJANGO_DEBUG=False
DJANGO_SECRET_KEY=your_strong_random_production_secret_key
DJANGO_ALLOWED_HOSTS=your-backend-domain.onrender.com,api.yourdomain.com

# Managed PostgreSQL
POSTGRES_DB=finsight_db
POSTGRES_USER=your_postgres_user
POSTGRES_PASSWORD=your_postgres_password
POSTGRES_HOST=your-postgres-host.com
POSTGRES_PORT=5432

# Redis & Celery
CELERY_BROKER_URL=rediss://default:password@your-redis-host.com:6379/0
CELERY_RESULT_BACKEND=rediss://default:password@your-redis-host.com:6379/0

# CORS Configuration
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app,https://yourdomain.com

# AI & OCR (Optional)
AI_ENABLED=True
OPENAI_API_KEY=sk-your-openai-api-key
```

### Step 2: Build & Start Commands

- **Build Command**:
  ```bash
  pip install -r backend/requirements/base.txt && python backend/manage.py collectstatic --noinput && python backend/manage.py migrate --noinput
  ```
- **Start Command**:
  ```bash
  gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
  ```

---

## 2. Frontend Deployment (Vercel)

1. Connect your GitHub repository to Vercel.
2. Set **Root Directory** to `frontend`.
3. Set **Build Command** to `npm run build`.
4. Set **Output Directory** to `dist`.
5. Configure Environment Variables:
   ```env
   VITE_API_BASE_URL=https://your-backend-domain.onrender.com/api
   ```
6. Deploy.

---

## 3. Initializing Admin User Safely

After deploying the backend database, create your initial administrator account using Django management command via SSH or Docker container:

```bash
python manage.py createsuperuser
```

Or convert an existing registered user to an administrator:

```python
python manage.py shell
>>> from django.contrib.auth import get_user_model
>>> User = get_user_model()
>>> u = User.objects.get(email="admin@yourdomain.com")
>>> u.role = "admin"
>>> u.is_staff = True
>>> u.is_superuser = True
>>> u.save()
```
