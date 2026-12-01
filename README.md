# Campus Connect – Centralized Hostel Issue Management Platform

A production-ready full-stack microservices application providing centralized hostel issue tracking, role-based governance, and real-time resolution workflows for Students, Wardens, Department Staff, and Administrators.

---

## 1. System Architecture

### Frontend
- **React 18 + Vite** with ES Modules
- **Tailwind CSS** with Plus Jakarta Sans typography and custom brand palette
- **React Router DOM v6** (Nested routes, Role-Based Access Control Protected Routes)
- **Context API** (`AuthContext` with JWT state management, `NotificationContext` with live updates)
- **Lucide React Icons** & **React Hot Toast** notifications

### Backend Microservices
All microservices run on Node.js / Express with ES Modules and clean separation (`controllers`, `services`, `models`, `routes`, `middleware`, `config`):
1. **API Gateway (Port 8000)**: Central reverse proxy, CORS, JWT verification, and internal identity forwarding.
2. **Auth Service (Port 5001)**: User registration, secure bcrypt hashing, JWT issuance, and RBAC verification.
3. **User Service (Port 5002)**: Profile management, resident directory search, and hostel residency data.
4. **Issue Management Service (Port 5003)**: Core complaint lodging, automatic category-to-department routing, status history tracking, and BullMQ event dispatch.
5. **Department Service (Port 5004)**: Service department directory, staff allocation, and workload statistics.
6. **Announcement Service (Port 5005)**: Official hostel circulars, pinned bulletins, and target hostel filtering.
7. **Notification Service & Worker (Port 5006)**: BullMQ asynchronous message processing, notification ledger, and unread counts.

### Infrastructure
- **MongoDB**: Separate logical databases per service (`campus_auth`, `campus_users`, `campus_issues`, `campus_departments`, `campus_announcements`, `campus_notifications`).
- **Redis & BullMQ**: Event queue pipeline for asynchronous notifications.
- **Docker & Docker Compose**: Unified container orchestration across all services, databases, and frontend.

---

## 2. Role-Based Navigation & Workflow

### 1. Home Page (`/`)
- Professional landing page asking **"Who are you?"**
- 4 interactive role-selection cards with unique icons, hover animations, feature lists, and quick-login triggers:
  - **Admin**: System governance, permissions, departments, and audit exports.
  - **Staff**: Department maintenance workorder queue, status timeline updates, and duty shift logger.
  - **Warden**: Hostel complaints oversight, block/room occupancy ledger, resident records, and campus bulletins.
  - **Student**: File complaints with dynamic categories, track resolution status, verify resolutions, and night curfew check-in.

### 2. Role-Specific Login (`/login/:role`)
- Dedicated login views (`/login/admin`, `/login/staff`, `/login/warden`, `/login/student`).
- Email and password fields with show/hide password toggle.
- "Remember me" and "Forgot password" self-service helpers.
- **Strict Authorization Rule**: The user's role is verified against their database record upon login; direct access or URL tampering is rejected and redirected.

### 3. Dedicated Role Dashboards
- **Student Dashboard (`/dashboard`)**: Room residency banner, status breakdown (Submitted, In Progress, Resolved), night attendance roll-call check-in, recent issues, and hostel notices.
- **Staff Dashboard (`/staff-dashboard`)**: Department workorder list, shift clock-in tracker, quick status updates ("Start Work", "Mark Resolved"), and complaint details.
- **Warden Dashboard (`/warden-dashboard`)**: Tabbed operations (Hostel Complaints, Room Allotment & Block Occupancy, Resident Directory), escalation tracker, and circular broadcasting.
- **Admin Dashboard (`/admin-dashboard`)**: Platform-wide user metrics, active service departments, resolution success rates, system parameters (Auto-routing toggle, SLA escalation window, maintenance mode), and JSON audit report export.

---

## 3. Quick Start & Execution

### Option A: Local Development

#### 1. Setup Backend Environment Files
```bash
cp backend/api-gateway/.env.example backend/api-gateway/.env
cp backend/services/auth-service/.env.example backend/services/auth-service/.env
cp backend/services/user-service/.env.example backend/services/user-service/.env
cp backend/services/issue-service/.env.example backend/services/issue-service/.env
cp backend/services/department-service/.env.example backend/services/department-service/.env
cp backend/services/announcement-service/.env.example backend/services/announcement-service/.env
cp backend/services/notification-service/.env.example backend/services/notification-service/.env
cp backend/internal-services.env.example backend/internal-services.env
```
Set the same generated `JWT_SECRET` in the API Gateway and every backend service environment file. Set the same `INTERNAL_SERVICE_SECRET` in the user service, issue service, and `backend/internal-services.env`. The gateway verifies login tokens before forwarding protected dashboard requests, so a missing or different secret causes successful logins to fail on the next API request. Keep generated `.env` files private and do not commit them.

#### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:5173
```

### Option B: Docker Compose (Full Stack)
```bash
cd backend
docker compose up --build
```

### Option C: Render

See the [Render deployment guide](./RENDER_DEPLOYMENT.md) for the Blueprint setup, required MongoDB configuration, environment variables, and post-deployment checks.

---

## 4. API Gateway Endpoints Summary

| Service | Route | Description |
|---|---|---|
| Auth Service | `POST /api/auth/register/student` | Student self-registration |
| Auth Service | `POST /api/auth/register/staff` | Staff/Warden creation (Admin only) |
| Auth Service | `POST /api/auth/login` | Login & receive JWT |
| User Service | `GET /api/users/profile` | Current user profile |
| User Service | `GET /api/users/search` | Search directory |
| Issue Service | `POST /api/issues` | Report new complaint |
| Issue Service | `GET /api/issues/my` | Logged-in student's issues |
| Issue Service | `GET /api/issues` | All issues (filtered by department for staff) |
| Issue Service | `PATCH /api/issues/:id/status` | Update issue status & history |
| Department Service | `GET /api/departments` | Active departments |
| Announcement Service | `GET /api/announcements` | Hostel announcements & circulars |
| Notification Service | `GET /api/notifications` | User notification ledger |
