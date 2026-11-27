# Phase 8 Project Audit

**Audit outcome: NOT COMPLETE.** The plan defines 60 business APIs. The code registers 55 APIs: all planned APIs in Phases 1–5 and 7, and none of the five Phase 6 market-event APIs. The registered route files were compared against the plan in [PHASE_WISE_PROMPTS.md](./PHASE_WISE_PROMPTS.md), then checked against controller/model behavior and the integration tests. Registration alone was not treated as proof of implementation.

## Verified evidence

- Backend suite: **108 passed, 0 failed, 0 skipped**, across 6 Vitest files.
- Client: Vite production build passed. No frontend test script is configured.
- Startup: backend connected to its local MongoDB and `GET /api/v1/health` returned HTTP 200.
- Browser: public dashboard checked at 375px and 320px viewport widths; no horizontal overflow was observed.
- Tests exercise auth, simulations, portfolio, scenarios, classrooms, analytics, leaderboard/achievement, and admin functionality. This is not an exhaustive per-endpoint invalid-input matrix, fuzz campaign, load test, or formal security assessment.

## Planned business API inventory (60)

Status meanings: **Implemented and Tested** means the route behavior is implemented and covered by the current backend integration suite. It does not mean every possible valid/invalid input combination was tested.

| # | Planned endpoint | Status |
|---:|---|---|
| 1 | `POST /api/v1/auth/register` | Implemented and Tested |
| 2 | `POST /api/v1/auth/login` | Implemented and Tested |
| 3 | `POST /api/v1/auth/refresh` | Implemented and Tested |
| 4 | `POST /api/v1/auth/logout` | Implemented and Tested |
| 5 | `GET /api/v1/users/me` | Implemented and Tested |
| 6 | `PATCH /api/v1/users/me` | Implemented and Tested |
| 7 | `POST /api/v1/simulations` | Implemented and Tested |
| 8 | `GET /api/v1/simulations/:id` | Implemented and Tested |
| 9 | `POST /api/v1/simulations/:id/start` | Implemented and Tested |
| 10 | `POST /api/v1/simulations/:id/advance-month` | Implemented and Tested |
| 11 | `POST /api/v1/simulations/:id/income` | Implemented and Tested |
| 12 | `POST /api/v1/simulations/:id/expenses` | Implemented and Tested |
| 13 | `POST /api/v1/simulations/:id/budget` | Implemented and Tested |
| 14 | `GET /api/v1/simulations/:id/summary` | Implemented and Tested |
| 15 | `GET /api/v1/portfolios/me` | Implemented and Tested |
| 16 | `POST /api/v1/portfolios/:id/assets` | Implemented and Tested |
| 17 | `POST /api/v1/portfolios/:id/trades` | Implemented and Tested |
| 18 | `GET /api/v1/portfolios/:id/history` | Implemented and Tested |
| 19 | `POST /api/v1/portfolios/:id/savings-goals` | Implemented and Tested |
| 20 | `PATCH /api/v1/savings-goals/:id` | Implemented and Tested |
| 21 | `GET /api/v1/events/available` | Implemented and Tested |
| 22 | `POST /api/v1/simulations/:id/events/trigger` | Implemented and Tested |
| 23 | `GET /api/v1/simulations/:id/events/history` | Implemented and Tested |
| 24 | `POST /api/v1/simulations/:id/decisions` | Implemented and Tested |
| 25 | `GET /api/v1/events/:id/learning-review` | Implemented and Tested |
| 26 | `GET /api/v1/scenarios/catalog` | Implemented and Tested |
| 27 | `POST /api/v1/classrooms` | Implemented and Tested |
| 28 | `GET /api/v1/classrooms/:id` | Implemented and Tested |
| 29 | `POST /api/v1/classrooms/:id/join` | Implemented and Tested |
| 30 | `GET /api/v1/classrooms/:id/students` | Implemented and Tested |
| 31 | `POST /api/v1/classrooms/:id/assignments` | Implemented and Tested |
| 32 | `GET /api/v1/classrooms/:id/progress` | Implemented and Tested |
| 33 | `POST /api/v1/teacher/scenarios` | Implemented and Tested |
| 34 | `GET /api/v1/teacher/scenarios` | Implemented and Tested |
| 35 | `GET /api/v1/teacher/scenarios/:id` | Implemented and Tested |
| 36 | `PATCH /api/v1/teacher/scenarios/:id` | Implemented and Tested |
| 37 | `POST /api/v1/teacher/scenarios/:id/publish` | Implemented and Tested |
| 38 | `POST /api/v1/teacher/scenarios/:id/assign` | Implemented and Tested |
| 39 | `GET /api/v1/leaderboards/global` | Implemented and Tested |
| 40 | `GET /api/v1/leaderboards/classroom/:id` | Implemented and Tested |
| 41 | `GET /api/v1/achievements` | Implemented and Tested |
| 42 | `GET /api/v1/users/me/achievements` | Implemented and Tested |
| 43 | `GET /api/v1/users/me/points` | Implemented and Tested |
| 44 | `GET /api/v1/analytics/me/overview` | Implemented and Tested |
| 45 | `GET /api/v1/analytics/me/decisions` | Implemented and Tested |
| 46 | `GET /api/v1/analytics/me/financial-health` | Implemented and Tested |
| 47 | `GET /api/v1/analytics/classrooms/:id` | Implemented and Tested |
| 48 | `GET /api/v1/analytics/classrooms/:id/report` | Implemented and Tested |
| 49 | `POST /api/v1/market-events` | Missing |
| 50 | `GET /api/v1/market-events/:id` | Missing |
| 51 | `POST /api/v1/market-events/:id/join` | Missing |
| 52 | `POST /api/v1/market-events/:id/actions` | Missing |
| 53 | `GET /api/v1/market-events/:id/results` | Missing |
| 54 | `GET /api/v1/admin/dashboard` | Implemented and Tested |
| 55 | `GET /api/v1/admin/users` | Implemented and Tested |
| 56 | `PATCH /api/v1/admin/users/:id/status` | Implemented and Tested |
| 57 | `PATCH /api/v1/admin/users/:id/role` | Implemented and Tested |
| 58 | `GET /api/v1/admin/scenarios` | Implemented and Tested |
| 59 | `PATCH /api/v1/admin/scenarios/:id/status` | Implemented and Tested |
| 60 | `GET /api/v1/admin/audit-logs` | Implemented and Tested |

`GET /api/v1/health` is an operational endpoint and is not part of the planned 60 business APIs.

## Findings and resolution status

| Finding | Resolution / status |
|---|---|
| Five Phase 6 market-event APIs and associated live event workflow are absent | **Unresolved.** Recorded as missing; no substitute endpoints were added. |
| Analytics and achievement lookup used `resolved` / `chosenOption`, unlike persisted `decided` / `chosenOptionId` | **Resolved.** Production queries and regression coverage now use persisted fields. |
| Savings-goal deposits changed user cash without matching linked simulation cash | **Resolved for tested sequential mutations.** Linked simulation cash is updated and regression-asserted. |
| Inactive users could remain authenticated; production JWT secret configuration | **Partially resolved.** Active-account enforcement and refresh-token revocation are implemented. Production now requires both JWT secrets and `.env.example` uses placeholders, but the code does not enforce minimum secret length or distinct values. |
| Error responses could leak internal 5xx messages or ignore parser status | **Resolved.** Middleware uses appropriate status codes and generic server-error responses. |
| Dashboard could overflow horizontally on narrow mobile viewports | **Resolved for checked 375px and 320px dashboard viewports.** This is not a full device/browser compatibility matrix. |
| Admin web control panel is absent | **Unresolved limitation.** Admin APIs are implemented; UI is not. |
| Virtual-cash mutations have no proven cross-model concurrency/atomicity guarantee; users can have multiple simulations while cash is user-level | **Unresolved financial integrity risk.** Sequential sync is tested, but concurrent requests and multiple-simulation allocation semantics were not verified. |
| Admin mutation and audit-record creation are not guaranteed atomic; direct database access can alter records despite API protections | **Unresolved audit durability limitation.** API reads are admin-only and API mutation endpoints do not expose log modification. |
| English/Telugu localization is incomplete in some dashboard areas | **Unresolved UX limitation.** Both languages exist, but translation coverage is partial. |

## Scope and limitations

- The test suite is backend-only. Frontend automated tests are not configured.
- Local startup and health verification do not constitute deployment or production-database verification.
- Tested virtual-money flows do not establish concurrent transaction isolation or financial reconciliation semantics across multiple simulations.
- No release-completion claim is made until the missing routes and unresolved risks are addressed or explicitly accepted and re-audited.
