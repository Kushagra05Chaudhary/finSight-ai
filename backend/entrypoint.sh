#!/bin/sh
# ======================================================
# FinSight AI — Backend Entrypoint Script
# Waits for PostgreSQL, runs migrations, then starts
# the Django development server.
# ======================================================

set -e

echo "⏳  Waiting for PostgreSQL at ${POSTGRES_HOST}:${POSTGRES_PORT}..."

# Poll until PostgreSQL accepts connections
until python -c "
import sys
import psycopg2
try:
    conn = psycopg2.connect(
        dbname='${POSTGRES_DB}',
        user='${POSTGRES_USER}',
        password='${POSTGRES_PASSWORD}',
        host='${POSTGRES_HOST}',
        port='${POSTGRES_PORT}'
    )
    conn.close()
    sys.exit(0)
except Exception as e:
    sys.exit(1)
" 2>/dev/null; do
  echo "  PostgreSQL not ready yet — retrying in 2s..."
  sleep 2
done

echo "✅  PostgreSQL is ready."

echo "🔄  Running database migrations..."
python manage.py migrate --noinput

echo "📦  Collecting static files..."
python manage.py collectstatic --noinput

echo "🚀  Starting Django development server on 0.0.0.0:8000..."
exec python manage.py runserver 0.0.0.0:8000
