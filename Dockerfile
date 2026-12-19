FROM node:22-bookworm-slim AS ui
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
COPY scripts/build.mjs /app/scripts/build.mjs
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt && useradd --create-home foodplease && mkdir /data && chown foodplease /data
COPY backend backend
COPY --from=ui /app/frontend/dist frontend/dist
ENV DJANGO_SETTINGS_MODULE=config.deploy_settings SP01_DATABASE=/data/foodplease.sqlite3 PYTHONDONTWRITEBYTECODE=1
USER foodplease
EXPOSE 8000
CMD ["sh", "-ec", "cd backend && python manage.py migrate --noinput && exec gunicorn --workers 1 --threads 4 --bind 0.0.0.0:${PORT:-8000} config.deploy_wsgi:application"]
