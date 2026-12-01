# Campus Connect Deployment Guide

## Active Architecture

- **Frontend (Render Static Site):** `https://campusconnect-asxu.onrender.com`
- **Backend API Gateway (Local PM2 / Docker + Ngrok Tunnel):** `https://draw-onlooker-retinal.ngrok-free.dev/api`

## Frontend Deployment (Render)

The root [`render.yaml`](./render.yaml) configures the `campus-connect-frontend` static site:

- `rootDir`: `./frontend`
- `buildCommand`: `npm install && npm run build`
- `staticPublishPath`: `./dist`
- `VITE_API_URL`: `https://draw-onlooker-retinal.ngrok-free.dev/api`
- SPA rewrite rule: `/*` -> `/index.html`

> [!IMPORTANT]
> `VITE_API_URL` is baked into the Vite production bundle at build time. Ensure `VITE_API_URL=https://draw-onlooker-retinal.ngrok-free.dev/api` is configured in the Render dashboard environment variables for the static site before triggering a deploy.

## Backend Startup (PM2 + Ngrok)

Start all backend microservices and the API gateway using PM2 from `backend/`:

```bash
cd backend
npx pm2 start ecosystem.config.cjs
```

Expose the API gateway (port `8000`) via Ngrok:

```bash
ngrok http 8000 --domain=draw-onlooker-retinal.ngrok-free.dev
```

## Verification

1. Health check:
   ```bash
   curl -i https://draw-onlooker-retinal.ngrok-free.dev/health -H "ngrok-skip-browser-warning: true"
   ```
2. CORS preflight check:
   ```bash
   curl -i -X OPTIONS 'https://draw-onlooker-retinal.ngrok-free.dev/api/auth/login' \
     -H 'Origin: https://campusconnect-asxu.onrender.com' \
     -H 'Access-Control-Request-Method: POST' \
     -H 'Access-Control-Request-Headers: Content-Type,Authorization,ngrok-skip-browser-warning' \
     -H 'ngrok-skip-browser-warning: true'
   ```
   The response should include `Access-Control-Allow-Origin: https://campusconnect-asxu.onrender.com`.
