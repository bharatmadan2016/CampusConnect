# Low-cost Render deployment

This Blueprint deploys the React frontend as a free Render Static Site and the entire backend in one free Render Docker Web Service. The backend still runs the API gateway, six API microservices, and BullMQ notification worker as separate Node.js processes under PM2. MongoDB Atlas and Upstash Redis are external services.

## Architecture and internal ports

| Process | Container port | Purpose |
|---|---:|---|
| API gateway | Render's `PORT` (defaults to 8000 locally) | Public API and JWT verification |
| Auth service | 5001 | Signup, login, and token issuance |
| User service | 5002 | User profiles and internal staff lookup |
| Issue service | 5003 | Issue API and BullMQ job producer |
| Department service | 5004 | Department API |
| Announcement service | 5005 | Announcement API |
| Notification service | 5006 | Notification API |
| Notification worker | None | BullMQ consumer |

PM2 restarts failed processes and forwards container logs to Render. The gateway proxies to `127.0.0.1` on each internal port. The auth and issue services also reach the user service over loopback. Only the gateway uses Render's injected `PORT`; the internal processes receive their own ports from [`ecosystem.config.cjs`](./backend/ecosystem.config.cjs). All processes inherit the same MongoDB URI, JWT secret, internal-service secret, and Redis URL.

## Free-tier limitations

- Render Free web services have **512 MB RAM and 0.1 CPU**. Running eight application processes plus PM2 in that limit can cause memory pressure or restarts; measure actual usage after deployment. If it is unstable, a plan with more than 512 MB (for example Render's `1c-2g`) is required and is not free.
- A Free web service spins down after 15 minutes without inbound traffic and can take about a minute to wake. The notification worker sleeps with the backend, so queued notifications may wait until the next request wakes the service. Free instances are not appropriate for production or time-sensitive background work.
- Render Free has 750 instance-hours per workspace per calendar month; all active Free web services in that workspace count toward the total. The backend filesystem is ephemeral. This project stores issue image URLs rather than uploaded image files, and persistent application data belongs in MongoDB/Redis.
- Upstash supports Redis TCP/TLS and is compatible with BullMQ. Its current Free tier lists 250 MB, 500,000 commands per month, and 10 GB monthly bandwidth. BullMQ communicates with Redis even when the queue is idle; Upstash recommends a fixed plan for sustained BullMQ use. Monitor command usage and expect queue operations to stop working if a free quota is exhausted.
- Atlas Free clusters have limited resources and no production SLA. Select a region close to the Render service. For Atlas network access, add the Render service's outbound IP ranges from its **Connect → Outbound** panel; those regional ranges are shared and can include multiple addresses. Avoid `0.0.0.0/0` where possible.

These are appropriate tradeoffs for a demo or low-traffic hobby deployment, not a production availability guarantee.

## External services and environment variables

Create an Atlas Free cluster and database user, then copy its application connection URI. One URI is shared by the services; each existing service continues to select its own database name in code.

Create an Upstash Redis database and use its **Redis TCP** connection string (not the REST URL), typically:

```text
rediss://default:<password>@<host>:6379
```

The existing queue code parses `rediss://` URLs and enables TLS, so it works with Upstash's Redis protocol.

Configure these values on the Render `campus-connect-backend` service:

| Variable | Required? | Value |
|---|---|---|
| `MONGODB_URI` | Yes | Atlas application connection URI |
| `REDIS_URL` | Yes | Upstash Redis TCP/TLS URL |
| `CLIENT_URL` | Yes | Exact frontend origin, including `https://` |
| `JWT_SECRET` | Generated | Blueprint generates a shared secret |
| `INTERNAL_SERVICE_SECRET` | Generated | Blueprint generates the secret used by internal user lookups |
| `JWT_EXPIRES_IN` | No | Blueprint sets `1d` |
| `ADMIN_BOOTSTRAP_NAME` | Optional | Set with the other two Admin bootstrap values, or leave all three unset |
| `ADMIN_BOOTSTRAP_EMAIL` | Optional | Set with the other two Admin bootstrap values, or leave all three unset |
| `ADMIN_BOOTSTRAP_PASSWORD` | Optional | Set with the other two Admin bootstrap values, or leave all three unset |

The frontend's `VITE_API_URL` is populated from the backend's `RENDER_EXTERNAL_URL` at static-site build time. `CLIENT_URL` is a manual value to avoid a circular Blueprint reference: if the static-site URL is not known at the initial Blueprint prompt, use a temporary origin, then update it to the deployed frontend's exact origin and redeploy the backend.

For local Docker testing, copy [`backend/.env.example`](./backend/.env.example) to `backend/.env` and replace the placeholders. Do not commit the filled-in file.

## Deploy with the Render Blueprint

1. Push the repository to a Git provider connected to Render.
2. Create the Atlas Free cluster and Upstash Redis database described above. Add the Render Oregon outbound IP ranges to the Atlas project's Network Access list.
3. In Render, choose **New → Blueprint**, select this repository and branch, and apply the root [`render.yaml`](./render.yaml).
4. Provide `MONGODB_URI`, `REDIS_URL`, and `CLIENT_URL` when prompted. If you do not yet know the static site's URL, use a temporary origin for `CLIENT_URL`. Leave all Admin bootstrap values empty, or configure all three.
5. Wait for the backend Docker deploy and frontend static build to finish. Update the backend's `CLIENT_URL` to the actual static-site origin if needed, save, and redeploy the backend.
6. Check `https://<backend-host>/health`, then test student signup/login, role-specific dashboards, protected API requests, issue creation, and notification processing. Inspect backend logs for all eight PM2 process names and watch Render memory/CPU and Upstash command usage.

### Render service settings

The Blueprint configures these settings automatically:

| Service | Type/plan | Build configuration | Health/routing |
|---|---|---|---|
| `campus-connect-backend` | Docker Web Service, Free, Oregon | Dockerfile `backend/Dockerfile`; context `backend`; startup command from Dockerfile | `/health`; public port from Render's `PORT` |
| `campus-connect-frontend` | Static Site, Free | Root `frontend`; `npm ci && npm run build`; publish `dist` | SPA fallback rewrites to `/index.html`; API URL references the backend |

## Local build and run commands

```sh
cp backend/.env.example backend/.env
# Edit backend/.env with working Atlas, Upstash, and secret values.
docker build --file backend/Dockerfile --tag campus-connect-backend:local backend
docker run --rm --name campus-connect-backend \
  --env-file backend/.env \
  --env PORT=8000 \
  --publish 8000:8000 \
  campus-connect-backend:local
```

In another terminal:

```sh
curl --fail http://localhost:8000/health
```

The frontend can be built locally with:

```sh
cd frontend
npm ci
VITE_API_URL=http://localhost:8000/api npm run build
```

## Deployment status

This repository contains deployment configuration only; no Render deployment or external Atlas/Upstash connectivity test has been performed. The free architecture is subject to the capacity, idling, and quota limits above.

References: [Render Free instances](https://render.com/docs/free), [Render compute plans](https://render.com/docs/compute-plans), [Render outbound IP ranges](https://render.com/docs/outbound-ip-addresses), [Upstash BullMQ integration](https://upstash.com/docs/redis/integrations/bullmq), [Upstash Redis pricing](https://upstash.com/pricing/redis), and [Atlas Free cluster limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/).
