# Campus Connect QA Test Report

**Test date:** 2026-11-30  
**Environment:** Local Docker Compose stack at `http://localhost:5173`  
**Browser automation:** Integrated browser with Playwright interaction; live application/API responses, no mocked responses  
**Overall assessment:** **Not ready for production or four-role acceptance.** Student flows and the first Admin bootstrap/login/profile were exercised. Warden/Staff complaint workflows remain blocked by missing assignment functionality, and development JWT-secret configuration needs remediation.

## Executive summary

| Result | Count |
|---|---:|
| Scenario rows assessed | 38 |
| Passed after fixes/retest | 32 |
| Failed / incomplete product behavior | 3 |
| Blocked / not executed | 3 |
| Fix groups verified | 12 |

Counts are scenario-level, not individual HTTP requests. Where a defect was found, the final status reflects the post-fix retest; the initial failure is recorded in the findings below. The latest run added live Admin/Staff/Student tests and a MongoDB verification of the full Student-to-Staff resolution path.

## Startup and environment

- The frontend, API gateway, Auth, User, Issue, Department, Announcement, and Notification services, the notification worker, MongoDB, and Redis were running in Docker after the latest rebuild.
- MongoDB and Redis reported healthy. The final frontend check returned HTTP 200, and the gateway health check returned HTTP 200 at `/health`.
- The frontend production build passed with Vite. Auth, User, Issue, and frontend images were rebuilt for the current fixes; the changed UI was reloaded and verified in the browser.
- The Auth service now reads the first-Admin bootstrap settings from a private local `.env` file. That file is ignored by Git and excluded from the Auth Docker build context.
- The Compose file emits an obsolete `version` warning and reports a pre-existing orphan `express_backend` container. It was left untouched.
- The Compose stack uses MongoDB and Redis; the notification worker uses Redis/BullMQ. No service-specific health endpoints were found beyond the gateway health endpoint.
- Service environment configuration comes from the services' `.env.example` files. Some service examples/fallbacks still use a known development JWT secret; replace it with a unique secret consistently across services before deployment. Previously exposed credential-like values must also be rotated. No secret values are reproduced here.

## Architecture and scope exercised

The running stack includes an API gateway and separate Auth, User, Issue, Department, Announcement, and Notification services, plus MongoDB, Redis, and a notification worker. Student and Staff interactions were run through separate real browser tabs and the live gateway. Admin-created Staff profiles, issue routing, Staff status changes, Student status visibility, and Admin final visibility were verified. Direct API probes and a read-only MongoDB query were used to confirm authorization and persisted issue fields. Notification creation and read-state behavior were observed through the UI and worker.

The browser session covered Student registration/login/logout, complaint creation and tracking, search/status filters, notifications, announcements, the Departments page, and Admin login/dashboard/profile. No privileged role was created by direct database writes or by bypassing authorization.

## Test results

| Test Case | Role | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| Compose application startup and gateway health | System | Core services start and gateway health succeeds | Core application containers were running; MongoDB and Redis healthy; gateway `/health` returned 200 | PASS |
| First Admin bootstrap and idempotence | System | Create one Admin only when none exists; store a bcrypt hash | Bootstrap created one Admin; DB verification confirmed one Admin and a bcrypt hash; service restart skipped creation and count remained one | PASS |
| Gateway auth route mapping | Student | Documented auth requests reach Auth service | Initially returned 404; path rewrite was corrected and registration then returned 201 | PASS after fix |
| Student registration, login, logout, and re-login | Student | Account can be created and session can be used again | Registered through the UI; login, logout, and re-login succeeded | PASS |
| Duplicate email registration | Student | Duplicate rejected as conflict | After fix, duplicate returned 409; concurrent duplicate requests produced one 201 and one 409 | PASS after fix |
| Missing fields, invalid email, and weak password | Student | Invalid registration rejected with client error | Required-field, invalid-email, and weak-password requests returned 400 after server validation was added | PASS after fix |
| Incorrect password | Student | Login denied | Returned 401 | PASS |
| Complaint creation across categories | Student | Submitted complaints persist with correct category/routing | Mess, Laundry, Washroom, and Maintenance complaints were submitted through the UI; expected department mappings were observed | PASS |
| Complaint list, details, ownership, and status display | Student | Student sees own complaints and current details/status | Own complaint list and detail pages showed the submitted records and statuses | PASS |
| Complaint status filtering and title search | Student | Filters return matching complaints | In Progress filter and title search each returned the expected Maintenance complaint | PASS |
| Read all complaints as Student | Student | Student must not see the global issue list | Initially returned 200 with all records; after authorization fix returned 403 | PASS after fix |
| Read or update another student's complaint | Student | Cross-owner access denied | Cross-student detail access and status update returned 403 | PASS after fix |
| Student status update and invalid transitions | Student | Student cannot perform staff workflow; invalid transitions rejected | The pre-fix unauthorized update was reproducible. After fix, invalid status returned 400 and disallowed transition returned 409 | PASS after fix |
| Missing, invalid, and expired JWT | Unauthenticated | Protected API rejects invalid authentication | Missing/invalid/expired token probes were rejected | PASS |
| Mongo query-operator input to login | Unauthenticated | Structured operator payload is rejected as invalid credentials input | Login returned 400; the request was not treated as an email/password query | PASS |
| Forged internal identity headers | Student/API | Caller-supplied identity headers must not impersonate a user | Announcement service rejected requests relying on forged forwarded identity headers | PASS after fix |
| Student access to protected role routes | Student | Role-restricted route is inaccessible | Role-route guard redirected/denied access | PASS |
| Profile projection on first profile read | Student | Authenticated account can load its profile | Missing profile projection was reproduced; verified JWT claims now create the profile on first read | PASS after fix |
| Admin dashboard and profile access | Admin | Admin can log in, open the dashboard, and load their profile | Login returned 200 and opened `/admin-dashboard`; profile API returned 200 and displayed the Admin profile | PASS |
| Notification delivery and read state | Student/Worker | Complaint events create notifications and read action updates unread count | Worker processed at least four submission notifications and one status-change notification; Notifications UI displayed entries and marking one read reduced unread count | PASS |
| Stored XSS-style title payload | Student | User content is displayed as text, not executable markup | A QA-only `<img ... onerror=...>` title was stored and shown literally; no browser dialog or script execution occurred | PASS |
| Announcements empty state | Student | Empty collection has a clear UI state | “No active notices” state displayed | PASS |
| Departments empty state | Student | Empty collection has an explanatory UI state | Page initially rendered blank below its heading; an explicit empty state was added, production image rebuilt, and the message verified in-browser | PASS after fix |
| Warden dashboard and complaint review/actions | Warden | Warden can review and manage relevant complaints | No supported Warden account provisioning path was available; workflow was not exercised | BLOCKED |
| Staff assigned queue and status workflow | Staff | Staff can view, progress, and resolve assigned work | A provisioned QA Staff account saw its assigned queue, moved an assigned issue to In Progress and Resolved, and the Student saw the final status | PASS |
| Admin Staff creation and Manage Users refresh | Admin | A new Staff account persists and appears in the directory immediately | UI creation returned 201; the profile appeared in the refreshed table with department/hostel and a success notification | PASS |
| Auth-to-User identity projection and private Staff lookup | System | Staff directory uses Auth IDs and cannot be queried publicly | Internal lookup returned the expected Auth user ID to Issue service; the same endpoint without the service secret returned 401 | PASS |
| Student complaint department/hostel routing | Student | New issue is matched to eligible Staff in the responsible department and hostel | A live Laundry issue returned department `Laundry Management`, Hostel 1, the matching Staff Auth ID, and status `Assigned` | PASS |
| Staff queue visibility after refresh | Staff | Assigned work remains visible after a dashboard refresh | The newly assigned complaint appeared in the Staff queue after a page reload | PASS |
| Student → Staff → Student/Admin lifecycle and persistence | Student/Staff/Admin | Assignment, progress, resolution, ownership, and final status persist end-to-end | Staff updates returned 200 for In Progress and Resolved; Student and Admin read the final status; MongoDB stored the matching student ID, Staff ID, department, and full status history | PASS |
| Cross-department Staff access | Staff | Staff cannot view or update another department's complaint | A separately authenticated General Maintenance Staff account received 403 for both Laundry issue detail and status update; the issue remained Resolved | PASS |
| Staff/Student tab session isolation | Staff/Student | Each tab retains its own role and identity across refreshes | Separate tabs retained Staff and Student identities after both accounts were active and pages refreshed; neither tab had shared legacy localStorage auth entries | PASS |
| Resolved issue actions and terminal transition | Staff | A resolved issue must not offer invalid actions or accept an illegal transition | Dashboard hides Start Work/Resolve for Resolved issues; direct API attempt to return it to In Progress returned 409 and the record remained Resolved | PASS |
| Full Student → Warden → Staff → Student → Admin manual-assignment lifecycle | All roles | Warden manually assigns/approves work, then Staff resolves and Student/Admin verify | The automatic Student-to-Staff lifecycle passed, but the Warden manual assignment/priority step remains unsupported and was not exercised | BLOCKED |
| BullMQ retry and failed-job handling | System | Retry/failure behavior is observable and reliable | Worker processed successful notifications; retry and failure handling were not exercised | BLOCKED |
| Warden assignment and priority-change workflow | Warden | Warden can assign staff and change priority | No assignment/priority endpoint or corresponding Warden UI was found; workflow cannot be completed | FAIL |
| Warden room allocation persistence | Warden | Success UI corresponds to a persisted update | Existing UI displays a success toast without persisting the allocation (implementation inspection; authorized Warden interaction unavailable) | FAIL |
| Admin settings persistence | Admin | Administrative changes persist server-side | Existing settings are client-side only (implementation inspection; authorized Admin interaction unavailable) | FAIL |

## Bugs reproduced and fixes

1. **Auth gateway route mismatch.** `/api/auth/...` requests were rewritten to the wrong service path and returned 404. The gateway rewrite was corrected in [app.js](backend/api-gateway/app.js); UI registration then succeeded.
2. **Student issue-list and status authorization.** A Student could retrieve the global issue list and change their own status to `In Progress`. Role scoping, ownership checks, and status-transition validation were added in [issue.js](backend/services/issue-service/routes/issue.js) and [issueController.js](backend/services/issue-service/controllers/issueController.js). Re-tests returned 403/400/409 for the prohibited cases.
3. **User/profile authorization gaps.** User directory routes were restricted and editable profile fields were allow-listed. Changes are in [user.js](backend/services/user-service/routes/user.js), [userController.js](backend/services/user-service/controllers/userController.js), and [authMiddleware.js](backend/services/user-service/middleware/authMiddleware.js).
4. **Missing profile projection.** A verified JWT now creates a profile projection on first profile read; see [userController.js](backend/services/user-service/controllers/userController.js).
5. **Forwarded identity trust.** Announcement authentication no longer trusts caller-supplied internal identity headers; see [authMiddleware.js](backend/services/announcement-service/middleware/authMiddleware.js).
6. **Registration validation.** Server validation now rejects malformed email and passwords shorter than eight characters, and duplicate-key registration returns 409. The frontend minimum was aligned in [authController.js](backend/services/auth-service/controllers/authController.js), [Register.jsx](frontend/src/pages/auth/Register.jsx), and [ManageUsers.jsx](frontend/src/pages/admin/ManageUsers.jsx).
7. **Departments blank page.** An explicit empty state was added to [Departments.jsx](frontend/src/pages/departments/Departments.jsx), then rebuilt and verified in the live browser.
8. **First Admin provisioning.** Auth startup now validates private bootstrap environment variables, bcrypt-hashes the password, creates an Admin only when no Admin exists, and refuses to promote an existing non-Admin account. The bootstrap logic is in [index.js](backend/services/auth-service/index.js); the private environment file is excluded from Git and the Docker build context.
9. **Staff profile identity and directory confirmation.** Auth and User services store accounts in separate databases. User projections now persist a unique sparse `authUserId`; the protected Staff directory returns that Auth ID (not the projection document ID), allowing issue assignment and Staff ownership checks to agree. The Admin directory confirms the created account by its unique email after refresh. See [user.js](backend/services/user-service/models/user.js), [userController.js](backend/services/user-service/controllers/userController.js), and [ManageUsers.jsx](frontend/src/pages/admin/ManageUsers.jsx).
10. **Department/hostel-aware Staff routing.** Issue creation maps category to department, looks up eligible Staff through a private-secret-protected internal endpoint, and chooses the least-loaded eligible Staff account. The persisted issue was assigned to the matching Laundry Staff account and appeared in that Staff member's dashboard. Staff can atomically claim unassigned work in their department; another department's Staff receives 403. See [issueController.js](backend/services/issue-service/controllers/issueController.js) and [authMiddleware.js](backend/services/user-service/middleware/authMiddleware.js).
11. **Cross-tab session collision.** Shared `localStorage` auth state caused one role tab to overwrite another. Auth tokens and user state now use tab-scoped `sessionStorage`; after simultaneous Staff and Student use and reload, each tab retained its own identity. See [AuthContext.jsx](frontend/src/context/AuthContext.jsx) and [api.js](frontend/src/services/api.js).
12. **Invalid Staff actions on resolved work.** The dashboard showed Start Work for terminal statuses. Its action buttons now follow the Staff transitions supported by the API; a Resolved issue renders neither Start Work nor Mark Resolved. See [StaffDashboard.jsx](frontend/src/pages/dashboard/StaffDashboard.jsx).

## Security findings and data handling

- **High priority before production:** service `.env.example` files and JWT fallback logic still rely on a known development secret. Replace the fallback with required, unique secret configuration shared consistently across the services. Rotate any credentials previously exposed in configuration.
- **Bootstrap password strength:** the configured Admin password is weak. Replace it with a unique, high-entropy password before using this account beyond local verification.
- **Authorization defect fixed:** pre-fix Student access to the global issue list and a status update were confirmed. After the fix, corresponding prohibited operations were denied. The resulting test issue remains in the QA dataset with its test status; it was not deleted.
- **Internal directory protection verified:** unauthenticated access to the internal Staff lookup returned 401. Issue service used the configured private secret successfully; it was not exposed in logs or this report.
- **Staff authorization verified:** a separately authenticated Staff account from another department received 403 on both issue detail and update attempts. The test did not alter the issue.
- **Session isolation verified:** the two browser tabs retained their respective Student and Staff identities after reload, and the legacy shared localStorage auth keys were absent.
- **Registration validation defect fixed:** malformed-email and weak-password QA accounts were accepted before validation was added. Those clearly labeled test records remain in the database; no data was deleted.
- The XSS-style payload was tested only as QA data in the local app and rendered as text. No external targets or real-user data were used.
- Test accounts/complaints were additive and QA-labelled. No production data was intentionally modified or removed.

## Blocked tests and remaining issues

- **Warden review and manual assignment/priority changes** remain unverified and unsupported by a complete UI/API workflow. Automatic Student-to-Staff department/hostel routing and the Staff resolution workflow were verified separately.
- **Warden room allocation** and **Admin settings** have UI behavior that does not persist data.
- **Warden room allocation** and **Admin settings** have UI behavior that does not persist data.
- BullMQ success processing was observed, but retry counts, backoff, dead-letter/failure behavior, and recovery were not validated.
- No persistent automated Playwright/API test suite was added. The repository did not provide an existing test runner/fixture setup for these multi-role flows, and privileged-account provisioning is unavailable. The frontend production build and backend JavaScript syntax checks passed during the fixes; this report records live browser/API observations separately from those checks.
- The Compose file's obsolete `version` warning and orphan `express_backend` container remain; neither blocked the Campus Connect stack.

## Final assessment

The live Student-to-Staff assignment and resolution path is verified through the browser, API, and MongoDB, including Admin final visibility and tab-scoped session persistence. The broader four-role acceptance and production release remain **blocked** until Warden manual assignment/priority workflow is available, non-persisting controls are fixed, BullMQ failure handling is validated, and development/bootstrap secrets are replaced and rotated.
