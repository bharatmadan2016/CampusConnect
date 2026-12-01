# Render Deployment Guide

This repository includes a Render Blueprint in [`render.yaml`](./render.yaml). It deploys the React frontend as a static site, the API gateway as the only public backend, the six API microservices as private services, a notification background worker, and a private Render Key Value instance for BullMQ.

## Current frontend/API origins

For the current deployment, the frontend origin is `https://campusconnect-asxu.onrender.com` and the API base URL is `https://campusconnect-1-u8ih.onrender.com/api`. The Blueprint sets:

- `CLIENT_URL=https://campusconnect-asxu.onrender.com` on the `campus-connect-api` gateway so CORS allows the deployed frontend.
- `VITE_API_URL=https://campusconnect-1-u8ih.onrender.com/api` on the static site so browser requests go to the deployed gateway instead of `http://localhost:8000`.

If these services already exist, apply/sync the Blueprint changes or set those exact environment variables in the Render dashboards. Save and redeploy the gateway, then redeploy the static site so Vite rebuilds with the new API URL. Do not include a trailing slash in `CLIENT_URL`.

Production frontend builds use the deployed API URL by default and replace a localhost API URL if one is accidentally configured; local development continues to use `http://localhost:8000`.

The Render Blueprint deploys the gateway and Auth Service separately, so the gateway's `AUTH_SERVICE_URL` is generated from the Auth Service's private host and port. Do not set it to `127.0.0.1` in this deployment. The alternative [`backend/Dockerfile`](./backend/Dockerfile) runs services together under PM2; in that mode, loopback is the default, but `AUTH_SERVICE_URL` and the other service URL variables can override it. If loopback returns `ECONNREFUSED` in the PM2 deployment, check the Auth Service process logs and `MONGODB_URI`, because the Auth Service only listens after MongoDB connects.

To check the gateway's preflight response:

```sh
curl -i -X OPTIONS 'https://campusconnect-1-u8ih.onrender.com/api/auth/login' \
  -H 'Origin: https://campusconnect-asxu.onrender.com' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: authorization,content-type'
```

The response should include `Access-Control-Allow-Origin: https://campusconnect-asxu.onrender.com`.

## Service layout

| Render service | Type | Image/build context | Port or role |
|---|---|---|---|
| `campus-connect-frontend` | Static site | `frontend/` | React/Vite; rewrites routes to `index.html` |
| `campus-connect-api` | Public Docker web service | `backend/api-gateway/` | Render-provided `PORT`; `/health` |
| `campus-connect-auth` | Private Docker service | `backend/services/auth-service/` | 5001 |
| `campus-connect-users` | Private Docker service | `backend/services/user-service/` | 5002 |
| `campus-connect-issues` | Private Docker service | `backend/services/issue-service/` | 5003 |
| `campus-connect-departments` | Private Docker service | `backend/services/department-service/` | 5004 |
| `campus-connect-announcements` | Private Docker service | `backend/services/announcement-service/` | 5005 |
| `campus-connect-notifications` | Private Docker service | `backend/services/notification-service/` | 5006 |
| `campus-connect-notification-worker` | Docker background worker | `backend/services/notification-service/` | BullMQ consumer; no HTTP port |
| `campus-connect-redis` | Render Key Value | Managed Redis-compatible service | Private `REDIS_URL` |

All backend services use the same MongoDB Atlas cluster URI. Mongoose selects each service's existing database name (`campus_auth`, `campus_users`, `campus_issues`, `campus_departments`, `campus_announcements`, or `campus_notifications`). Redis and the HTTP microservices are reached through Render's private network. The Blueprint places those services in `oregon`; keep them in the same region for private-network connectivity.

## Before deploying

1. Push the repository to a Git provider connected to Render. The Blueprint must be at the repository root.
2. Create a MongoDB Atlas cluster and database user. Configure Atlas Network Access to allow connections from your Render services. Prefer Render static outbound IPs or a private connection where your Render plan supports them; avoid opening Atlas to `0.0.0.0/0` for production.
3. Keep the Atlas URI private. The Blueprint prompts for `MONGODB_URI` once on the auth service; the other MongoDB services reference that value. Do not put credentials in this repository.
4. Choose whether to bootstrap the first Admin account. If needed, provide `ADMIN_BOOTSTRAP_NAME`, `ADMIN_BOOTSTRAP_EMAIL`, and `ADMIN_BOOTSTRAP_PASSWORD` during initial Blueprint setup. The bootstrap process creates an Admin only when the database has no Admin already.

Render does not provide MongoDB in this Blueprint. A reachable MongoDB-compatible external service is a deployment prerequisite. Render Key Value is included for the existing BullMQ queue; the Redis instance allows only private-network connections and uses persistence.

## Deploy with the Blueprint

1. In Render, choose **New → Blueprint**, connect the repository, and select the branch containing `render.yaml`.
2. Review the services Render detects. Supply the MongoDB URI, `CLIENT_URL`, and, if bootstrapping an Admin, the three Admin bootstrap values. If the static-site URL is not known yet, use a temporary origin for `CLIENT_URL` and replace it after the first deploy.
3. Apply the Blueprint. Render generates shared `JWT_SECRET` and `INTERNAL_SERVICE_SECRET` values; the Blueprint shares the JWT secret across token issuers/verifiers and the internal secret across the user and issue services.
4. Wait for the gateway and static site to finish deploying. The Blueprint references Render-provided private service hostnames, the Key Value connection URL, and the gateway URL; no private service URLs should be entered manually.
5. Set the gateway's `CLIENT_URL` to the actual static-site origin (for example, `https://<your-static-site>.onrender.com`) and redeploy the gateway. If the static-site URL is not available during the initial Blueprint prompt, use a temporary value and replace it once the static site has deployed.
6. Check `https://<gateway-host>/health`, then open the static-site URL and test student signup/login, role-specific login, protected dashboards, issue creation, and notifications.

The frontend's `VITE_API_URL` is wired to the gateway's Render URL. `CLIENT_URL` is deliberately a manual setting to avoid a circular Blueprint reference between the gateway and static site. Use the exact frontend origin (including `https://`); if you use a custom frontend domain, use that domain instead.

## Environment variables

### Manually configure

| Variable | Where | Purpose |
|---|---|---|
| `MONGODB_URI` | `campus-connect-auth` | MongoDB Atlas connection URI. Other services reference this value. |
| `ADMIN_BOOTSTRAP_NAME` | `campus-connect-auth` | Optional first Admin's name. |
| `ADMIN_BOOTSTRAP_EMAIL` | `campus-connect-auth` | Optional first Admin's email. |
| `ADMIN_BOOTSTRAP_PASSWORD` | `campus-connect-auth` | Optional first Admin's password; use a strong unique password. |
| `CLIENT_URL` | `campus-connect-api` | Exact browser origin allowed by gateway CORS; currently `https://campusconnect-asxu.onrender.com`. |

The Blueprint marks Admin bootstrap values as secrets/prompts. Configure all three or leave them unset; the auth service rejects a partial bootstrap configuration. They are only used when there is no existing Admin.

### Supplied by the Blueprint

- `JWT_SECRET` is generated once in a Render environment group and shared by the gateway and all JWT-verifying/signing services.
- `INTERNAL_SERVICE_SECRET` is generated once and shared by the user and issue services.
- Service ports, private HTTP host/port values, and `REDIS_URL` are generated or referenced from Render services.
- `VITE_API_URL` is set to the deployed gateway URL at frontend build time.

The corresponding local templates are [`backend/api-gateway/.env.example`](./backend/api-gateway/.env.example), each backend service's `.env.example`, [`backend/internal-services.env.example`](./backend/internal-services.env.example), and [`frontend/.env.example`](./frontend/.env.example). They contain placeholders/local development values only; never copy a real secret into a template.

## Health, storage, and operational notes

- The gateway exposes `/health`, which Render checks. Database-backed APIs also expose `/health` and return `503` if their Mongo connection is not ready. Render Blueprint health checks apply to web services; the private services still have endpoints for internal diagnostics. The queue worker is a background worker and has no HTTP health endpoint.
- Service processes bind to `0.0.0.0` and use `process.env.PORT` where applicable. Private services use their configured internal ports.
- Issue image fields store image URLs; this repository does not implement a binary file-upload endpoint or persistent upload storage. If uploads are required, add an object-storage provider (for example S3-compatible storage or Cloudinary) and its credentials before enabling that feature.
- The existing `CLOUDINARY_*` values are not referenced by application code and are not required by this Blueprint.
- Render private services and a persistent Key Value plan are paid resources. Free web instances also have limitations; check current Render pricing before applying the Blueprint.
- The existing Docker Compose file is for local orchestration and is not used by Render. Render builds each backend from its service-specific Docker context. `.dockerignore` files prevent local `.env` files from entering those image build contexts.

## Validation and deployment status

The Blueprint is a deployment configuration, not a deployment. Applying it requires a Render account, a reachable MongoDB URI, and successful service builds. After applying it, verify the Render deploy logs, gateway health check, and the end-to-end flows listed above. No Render deployment has been performed as part of preparing this repository.

Useful Render references: [Blueprint specification](https://render.com/docs/blueprint-spec), [private networking](https://render.com/docs/private-network), and [Key Value](https://render.com/docs/key-value).
