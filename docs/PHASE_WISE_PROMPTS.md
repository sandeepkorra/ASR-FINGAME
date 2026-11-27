# ASR_FinGamiiedSimulator — Phase-Wise Implementation Prompts

This document stores the implementation specifications and testing criteria for each phase of the **ASR_FinGamiiedSimulator** educational platform.

---

## Global Rules
1. Inspect existing repository, configuration, and test setup before changes.
2. Preserve working features, UI, authentication, and data integrity.
3. No fake APIs, hardcoded test results, or placeholder endpoints.
4. Virtual money only — strict separation from real banking.
5. Automated testing required for every phase before proceeding.
6. Support bilingual Telugu/English educational content where appropriate.

---

## Phase 0: Existing Project Audit & Baseline (Completed)
- Inspect existing codebase, frameworks, dependencies, and environment.
- Create `docs/PROJECT_AUDIT.md` with 60-API baseline inventory.
- Verify Node.js, npm, and MongoDB services.

---

## Phase 1: Authentication & User Profiles (6 APIs)
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- **Roles:** `student`, `teacher`, `admin`.
- **Security:** bcrypt password hashing, JWT tokens, RBAC middleware, sanitize inputs, forbid self-elevation to admin.
- **Testing:** Unit & integration tests with Supertest and MongoDB in-memory or local test database.

---

## Phase 2: Virtual Economy & Monthly Budget (8 APIs)
- `POST /api/v1/simulations`
- `GET /api/v1/simulations/:id`
- `POST /api/v1/simulations/:id/start`
- `POST /api/v1/simulations/:id/advance-month`
- `POST /api/v1/simulations/:id/income`
- `POST /api/v1/simulations/:id/expenses`
- `POST /api/v1/simulations/:id/budget`
- `GET /api/v1/simulations/:id/summary`
- **Logic:** Monthly savings = Income - Expenses; Net Worth = Assets - Liabilities; Savings Rate = (Savings/Income)*100.
- **Testing:** Concurrency protection, prevent duplicate advance-month, balance tracking.

---

## Phase 3: Portfolio, Savings Goals, Events & Scenarios (12 APIs)
- `GET /api/v1/portfolios/me`
- `POST /api/v1/portfolios/:id/assets`
- `POST /api/v1/portfolios/:id/trades`
- `GET /api/v1/portfolios/:id/history`
- `POST /api/v1/portfolios/:id/savings-goals`
- `PATCH /api/v1/savings-goals/:id`
- `GET /api/v1/events/available`
- `POST /api/v1/simulations/:id/events/trigger`
- `GET /api/v1/simulations/:id/events/history`
- `POST /api/v1/simulations/:id/decisions`
- `GET /api/v1/events/:id/learning-review`
- `GET /api/v1/scenarios/catalog`
- **Logic:** Simulated asset trading, savings goals allocation, educational consequences in Telugu & English.

---

## Phase 4: Classrooms & Teacher Scenario Builder (12 APIs)
- `POST /api/v1/classrooms`
- `GET /api/v1/classrooms/:id`
- `POST /api/v1/classrooms/:id/join`
- `GET /api/v1/classrooms/:id/students`
- `POST /api/v1/classrooms/:id/assignments`
- `GET /api/v1/classrooms/:id/progress`
- `POST /api/v1/teacher/scenarios`
- `GET /api/v1/teacher/scenarios`
- `GET /api/v1/teacher/scenarios/:id`
- `PATCH /api/v1/teacher/scenarios/:id`
- `POST /api/v1/teacher/scenarios/:id/publish`
- `POST /api/v1/teacher/scenarios/:id/assign`
- **Logic:** Classroom enrollment via unique code, teacher authorization, scenario draft vs published moderation.

---

## Phase 5: Leaderboards, Achievements & Analytics (10 APIs)
- `GET /api/v1/leaderboards/global`
- `GET /api/v1/leaderboards/classroom/:id`
- `GET /api/v1/achievements`
- `GET /api/v1/users/me/achievements`
- `GET /api/v1/users/me/points`
- `GET /api/v1/analytics/me/overview`
- `GET /api/v1/analytics/me/decisions`
- `GET /api/v1/analytics/me/financial-health`
- `GET /api/v1/analytics/classrooms/:id`
- `GET /api/v1/analytics/classrooms/:id/report`
- **Logic:** Financial literacy metrics (emergency fund ratio, savings consistency), privacy preservation on public boards.

---

## Phase 6: Multiplayer Market Events (5 APIs)
- `POST /api/v1/market-events`
- `GET /api/v1/market-events/:id`
- `POST /api/v1/market-events/:id/join`
- `POST /api/v1/market-events/:id/actions`
- `GET /api/v1/market-events/:id/results`
- **Logic:** Real-time event rooms, synchronized rounds, server-side validation against client manipulation.

---

## Phase 7: Administration & Security (7 APIs)
- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:id/status`
- `PATCH /api/v1/admin/users/:id/role`
- `GET /api/v1/admin/scenarios`
- `PATCH /api/v1/admin/scenarios/:id/status`
- `GET /api/v1/admin/audit-logs`
- **Logic:** Role escalation prevention, immutable audit logs, scenario moderation.

---

## Phase 8: Final 60-API Audit, Integration & Release Check
- **Audit result: incomplete; do not call the project complete.**
- Registered and implemented: 55 planned APIs. Missing: all 5 Phase 6 `/api/v1/market-events` APIs. The exact 60-route inventory and statuses are in [PROJECT_AUDIT.md](./PROJECT_AUDIT.md).
- Backend verification: 108 passed, 0 failed, 0 skipped, across 6 test files. The tests exercise implemented workflows but are not an exhaustive per-endpoint invalid-input matrix.
- Frontend automated tests: not configured. Vite production build: passed.
- Backend startup connected to the local MongoDB; `GET /api/v1/health` returned HTTP 200.
- Browser check found no horizontal overflow on the public dashboard at 375px and 320px. Translation coverage is partial; some dashboard text is not localized.
- Student, teacher, and admin backend API flows are covered by tests. The admin API has no corresponding control-panel UI.
- Security/regression fixes and remaining cash-atomicity, audit-atomicity, and market-event limitations are listed in [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) and [TESTING_REPORT.md](./TESTING_REPORT.md).
- `API_DOCUMENTATION.md`, `README.md`, and the audit/report documents have been updated with verified setup and status information.
