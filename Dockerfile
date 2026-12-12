FROM node:22-bookworm-slim AS ui
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src src
COPY scripts scripts
COPY index.html tsconfig.json vite.config.ts ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY lab/sp01/requirements.txt lab/sp01/requirements.txt
COPY requirements*.txt ./
RUN pip install --no-cache-dir -r requirements-deploy.txt && useradd --create-home foodplease && mkdir /data && chown foodplease /data
COPY lab lab
COPY docs/arquitectura/paquetes/VS01/datos.json docs/arquitectura/paquetes/VS01/datos.json
COPY --from=ui /app/dist dist
ENV DJANGO_SETTINGS_MODULE=crud.deploy_settings SP01_DATABASE=/data/foodplease.sqlite3 PYTHONDONTWRITEBYTECODE=1
USER foodplease
EXPOSE 8000
CMD ["sh", "-ec", "cd lab/sp01/backend && python manage.py migrate --noinput && exec gunicorn --workers 1 --threads 4 --bind 0.0.0.0:${PORT:-8000} crud.deploy_wsgi:application"]
