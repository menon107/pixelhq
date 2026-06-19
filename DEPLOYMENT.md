# PixelHQ Backend — Deployment Guide

## Architecture

```
┌─────────────┐     HTTPS/WSS      ┌──────────────────┐     Pooler      ┌─────────────┐
│  Frontend   │ ─────────────────► │  Backend (Docker)│ ──────────────► │  Supabase   │
│  (Vercel)   │   REST + Socket.IO │  Express + IO    │   Prisma      │  PostgreSQL │
└─────────────┘                    └──────────────────┘               └─────────────┘
```

| Component | Stack |
|-----------|--------|
| **Framework** | Node.js 20 + Express 4 + Socket.IO 4 |
| **ORM** | Prisma 5 (PostgreSQL) |
| **Auth** | JWT (access + refresh tokens), argon2 |
| **Build** | esbuild bundle → `dist/main.js` |
| **Health** | `GET /health` (includes DB ping) |

---

## Quick start (Docker)

### 1. Configure environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env — no quotes around DATABASE_URL (required for docker --env-file)
```

### 2. Build image

```bash
docker build -t pixelhq-backend .
```

### 3. Run locally

```bash
# Default port 4000
docker run --rm -p 4000:4000 --env-file backend/.env -e NODE_ENV=production pixelhq-backend

# Map host 3000 → container (set PORT inside container)
docker run --rm -p 3000:3000 -e PORT=3000 --env-file backend/.env -e NODE_ENV=production pixelhq-backend
```

### 4. Verify

```bash
curl http://localhost:4000/health
```

---

## Docker Hub

```bash
docker build -t pixelhq-backend .
docker tag pixelhq-backend YOUR_DOCKERHUB_USER/pixelhq-backend:latest
docker login
docker push YOUR_DOCKERHUB_USER/pixelhq-backend:latest
```

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Supabase transaction pooler (port 6543) |
| `DIRECT_URL` | Yes | Session pooler (port 5432) for migrations |
| `JWT_ACCESS_SECRET` | Yes | 64+ byte random hex |
| `JWT_REFRESH_SECRET` | Yes | 64+ byte random hex |
| `FRONTEND_URL` | Yes | Primary frontend URL (used when CORS is restricted) |
| `CORS_ORIGINS` | No | `*` for all origins, or comma-separated list |
| `CORS_ALLOW_ALL` | No | `true` to allow any origin (works with cookies/auth) |
| `PORT` | No | Default `4000` |
| `HOST` | No | Default `0.0.0.0` |
| `SKIP_MIGRATIONS` | No | `true` to skip migrate on startup |
| `LOG_TO_FILE` | No | `true` to write logs/ files (off in Docker by default) |

---

## Recommended platform: **Render**

Best free fit: Docker + WebSockets + health checks. Use external Supabase for Postgres.

1. Push to GitHub
2. Render → New Blueprint → `render.yaml`
3. Set `DATABASE_URL`, `DIRECT_URL`, `FRONTEND_URL`, JWT secrets

Also supported: **Railway** (`railway.toml`), **Fly.io** (`fly.toml`), **Koyeb** (`koyeb.yaml`).

---

## Troubleshooting

### `P1013: scheme is not recognized`

Remove quotes around `DATABASE_URL` in `.env` when using `docker --env-file`.

### `P1001: Can't reach database server`

Use Supabase **pooler** URLs, not direct `db.*.supabase.co` (IPv6-only on many networks).

### `EACCES: permission denied, mkdir 'logs'`

Fixed — production Docker logs to stdout only. Set `LOG_TO_FILE=true` only if `logs/` is writable.

### CORS errors

Set `CORS_ORIGINS=*` or `CORS_ALLOW_ALL=true` to allow all origins. For a locked-down setup, set `FRONTEND_URL` to the exact frontend origin, or use `CORS_ORIGINS` for multiple domains.
