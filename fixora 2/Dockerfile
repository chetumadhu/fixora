# Multi-stage Dockerfile for Fixora AI Smart Home Platform

# --- Stage 1: Build React Frontend ---
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY . /app
WORKDIR /app/frontend
RUN npm ci || npm install
RUN npm run build

# --- Stage 2: Production FastAPI Server ---
FROM python:3.12-slim AS runner
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY . /app
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

COPY --from=frontend-builder /app/frontend/dist /app/backend/static

WORKDIR /app/backend

ENV PYTHONUNBUFFERED=1
ENV PORT=8000

EXPOSE 8000

CMD ["sh", "-c", "python seed.py && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

