# ASR_FinGamiiedSimulator
## Gamified Financial Literacy Simulator for ASR District Students

**Learn Money. Save Smart. Build Your Future.**

## Current Verified Status (Phase 8 Audit)

- **55 of the 60 planned business APIs** are registered and covered by the backend integration suites. The five Phase 6 `/api/v1/market-events` APIs are **missing**; the project is not complete against the 60-API target.
- The current backend run passed **108 tests across 6 test files**. The client has no configured automated test script.
- The client production build succeeds. The server connected to MongoDB and returned HTTP 200 from `/api/v1/health`.
- Browser checks at 375px and 320px found no horizontal overflow on the public dashboard.
- Student, teacher, and admin backend API flows have integration coverage. There is no admin control-panel page.
- The UI and learning content support both English and Telugu, but not every dashboard string is localized.
- Known release limitations, including financial mutation concurrency and the missing market APIs, are recorded in [docs/PROJECT_AUDIT.md](./docs/PROJECT_AUDIT.md) and [docs/TESTING_REPORT.md](./docs/TESTING_REPORT.md).

## 1. Project Overview

ASR_FinGamiiedSimulator is a gamified financial literacy platform designed to help students in Alluri Sitharama Raju (ASR) district, Andhra Pradesh, understand practical money management through interactive virtual financial simulations.

Students learn how to manage income, control expenses, create budgets, build savings, understand loans and interest, explore simulated investments, and make responsible financial decisions.

Instead of risking real money, students use virtual money to experience realistic financial situations and learn from their decisions.

The platform also enables teachers to manage classrooms, create financial learning scenarios, assign challenges, and monitor student learning progress.

Administrators manage platform users, educational scenarios, permissions, and system activity.

## 2. Project Objectives

- Improve financial literacy among ASR district students.
- Teach students how to save money and manage monthly expenses.
- Explain the difference between needs and wants.
- Demonstrate emergency funds and responsible borrowing.
- Teach loan interest, inflation, taxes, and investment risk.
- Encourage responsible financial decision-making through educational games.
- Provide classroom-based financial learning activities.
- Support Telugu and English educational content.
- Measure improvements in students' financial knowledge.
- Make financial education accessible through a mobile-friendly interface.

## 3. Target Users

### Student
Students participate in financial simulations, manage virtual money, set savings goals, complete challenges, review decisions, and earn educational achievements.

### Teacher / Facilitator
Teachers create classrooms, authorize student participation, assign learning activities, design custom financial scenarios, and review student progress.

### Platform Admin
Administrators manage users, roles, scenario moderation, platform settings, and audit records.

Access to sensitive operations must be enforced by the backend, not just by hiding frontend buttons.

## 4. Main Game Features

### Virtual Economy Simulation
Students receive virtual income, manage expenses, create budgets, and advance through simulated financial months.

### Smart Savings Challenges
Students create savings goals, monitor progress, and learn how regular saving can help prepare for future expenses.

### Virtual Investment Portfolio
Students explore simulated assets, portfolio changes, diversification, market uncertainty, and potential losses without real-money trading.

### Financial Event Scenarios
Students respond to simulated events such as unexpected expenses, job loss, inflation, and market crashes.

### Classroom Management
Teachers manage authorized classrooms, assign challenges, and review learning outcomes.

### Leaderboards and Achievements
Students earn rewards for responsible budgeting, saving, financial knowledge, and thoughtful decisions.

### Decision History and Analytics
Students review their financial choices and understand how those choices affect their virtual financial position.

### Multiplayer Market Events
Students participate in authorized real-time classroom events using Socket.io.

### Teacher Scenario Builder
Teachers create educational scenarios with learning objectives, starting conditions, choices, consequences, and explanations in Telugu and English.

### Administration
Administrators manage platform users, educational content, scenario approvals, and audit records.

## 5. Technology Stack

The intended technology stack is:

**Frontend**
- React
- Vite
- JavaScript
- React Router
- CSS or Tailwind CSS
- Recharts
- Socket.io Client

**Backend**
- Node.js
- Express.js
- REST APIs
- Socket.io

**Database**
- MongoDB
- Mongoose

**Authentication and Security**
- JWT-based authentication
- bcrypt password hashing
- Role-based access control
- Input validation
- Secure session handling
- Rate limiting and audit logging

**Testing and Development**
- Vitest or Jest, according to the existing configuration
- Supertest
- React Testing Library
- Git and GitHub
- Swagger / OpenAPI documentation

The actual installed packages and versions must be verified against the project's `package.json` files.

## 6. System Architecture

The application follows a frontend-backend-database architecture.

1. The React frontend provides dashboards, financial games, forms, and analytics.
2. The Express backend handles authentication, authorization, financial calculations, and business logic.
3. MongoDB stores users, simulations, financial transactions, classroom information, scenarios, and learning progress.
4. Socket.io supports authorized real-time classroom events.
5. Automated tests verify API behavior, financial calculations, security, and frontend integration.

Typical request flow:

Student Interface → React Frontend → Express API → Validation and Authorization → Business Logic → MongoDB → API Response → Updated Interface

Socket.io provides an additional real-time communication channel for multiplayer events.

## 7. Target: 60 Business API Endpoints

The project development plan targets 60 documented business API endpoints across ten modules.

| Module | Target APIs |
|---|---:|
| Authentication and Profiles | 6 |
| Virtual Economy Simulation | 8 |
| Portfolio and Savings Goals | 6 |
| Financial Events and Scenarios | 6 |
| Classroom and Cohort Management | 6 |
| Leaderboards and Achievements | 5 |
| Decision History and Analytics | 5 |
| Multiplayer Market Events | 5 |
| Teacher Custom Scenario Builder | 6 |
| Platform Administration | 7 |
| **Total** | **60** |

This table describes the target architecture, not proof that all endpoints have already been implemented.

The actual number of implemented endpoints must be verified by inspecting the registered backend routes.

### API conventions

The planned API prefix is:

`/api/v1`

Example endpoints:

- `POST /api/v1/auth/login`
- `GET /api/v1/users/me`
- `POST /api/v1/simulations`
- `GET /api/v1/simulations/:id/summary`
- `POST /api/v1/classrooms`
- `GET /api/v1/leaderboards/global`
- `POST /api/v1/teacher/scenarios`

If the existing application uses different paths, document the actual paths and update the API inventory before changing the architecture.

## 8. Financial Simulation Rules

All game transactions use virtual money.

Example starting conditions for a simulation:

- Initial virtual cash: ₹5,000
- Monthly virtual income: ₹3,000
- Essential expenses: ₹1,500
- Optional spending budget: ₹500
- Emergency savings target: ₹2,000

These values are illustrative and should be configurable.

### Core calculations

**Monthly Savings**

Monthly Savings = Total Income − Total Expenses

**Net Worth**

Net Worth = Total Assets − Total Liabilities

**Savings Rate**

Savings Rate = (Savings ÷ Income) × 100, when income is positive.

**Financial Integrity**

- Transfers between a student's own accounts must not create additional money.
- Asset purchases must reduce cash and update the asset position.
- Loans must record both the cash received and the liability incurred.
- Interest calculations must use a clearly defined formula.
- Repeated requests must not duplicate financial transactions.
- Every financial mutation must be validated on the backend.

These calculations are educational simulations and must not be represented as personalized financial advice.

## 9. Database Design

The intended database design may include the following models, depending on the existing implementation:

- User
- Session or RefreshToken
- Classroom
- ClassroomMembership
- Simulation
- FinancialAccount
- FinancialTransaction
- Budget
- SavingsGoal
- Portfolio
- Asset
- PortfolioTransaction
- Scenario
- ScenarioVersion
- SimulationEvent
- StudentDecision
- Assignment
- AssignmentSubmission
- MarketEvent
- MarketEventParticipant
- Achievement
- UserAchievement
- AuditLog

Use appropriate schema validation, indexes, timestamps, access restrictions, and relationships.

Never store real bank credentials or require real-money deposits to play the game.

## 10. Phase-Wise Development and Testing

Development should proceed in small, verifiable phases. Every phase includes implementation, testing, bug fixing, and regression testing.

### Phase 0 — Existing Project Audit
Inspect the repository, identify working features, inventory registered APIs, run existing tests, and record the initial build status.

### Phase 1 — Authentication and Profiles
Verify registration, login, session handling, user profiles, password hashing, and Student/Teacher/Admin permissions.

### Phase 2 — Virtual Economy
Implement and test income, expenses, budgets, month advancement, financial transactions, savings, and net-worth calculations.

### Phase 3 — Portfolios and Scenarios
Implement savings goals, simulated assets, portfolio history, financial events, decision outcomes, and learning reviews.

### Phase 4 — Classrooms and Custom Scenarios
Implement classroom membership, assignments, teacher-authored scenarios, publication, and progress reporting.

### Phase 5 — Leaderboards and Analytics
Implement achievements, ranking rules, decision history, financial learning metrics, and classroom reports.

### Phase 6 — Multiplayer Events
Implement Socket.io authentication, classroom rooms, market events, event actions, and result calculation.

### Phase 7 — Administration and Final Audit
Implement administration APIs, scenario moderation, user management, audit logs, and the complete 60-API verification.

**Rule:** Do not proceed to the next phase until the current phase's changes have been reviewed and its relevant tests have been executed. Record any unresolved issues.

## 11. Testing Strategy

Testing must verify that the application works correctly, rather than merely confirming that the server starts.

### Backend API Testing
- Validate successful requests and responses.
- Test missing and invalid authentication.
- Test role and resource authorization.
- Test invalid input and database errors.
- Verify data persistence.
- Verify appropriate HTTP status codes.

### Financial Logic Testing
- Verify income and expense calculations.
- Verify savings and net worth.
- Test loan interest calculations.
- Prevent duplicate financial mutations.
- Verify portfolio and asset balance consistency.
- Test month advancement and scenario outcomes.

### Security Testing
- Prevent students from assigning themselves administrative roles.
- Prevent access to another student's private information.
- Prevent unauthorized classroom management.
- Validate Socket.io room access.
- Verify secure handling of authentication tokens.

### Frontend Testing
- Test login and registration flows.
- Test dashboard navigation and form validation.
- Verify API loading, error, and empty states.
- Verify that game actions update the displayed data correctly.
- Check responsive layouts and keyboard accessibility.

### Regression Testing
After every phase, rerun relevant tests from previous phases to ensure that existing features continue working.

### Release Verification
Record the actual test counts, build results, API inventory, and unresolved defects. Never report unexecuted tests as passed.

## 12. Phase-Wise AI Development Prompts

The detailed implementation prompts should be maintained in a separate project document.

Recommended file:

`docs/PHASE_WISE_PROMPTS.md`

That document should contain:
- Phase 0: Existing project audit.
- Phase 1: Authentication and permissions.
- Phase 2: Virtual economy.
- Phase 3: Portfolio and scenarios.
- Phase 4: Classroom and custom scenario builder.
- Phase 5: Leaderboards and analytics.
- Phase 6: Multiplayer events.
- Phase 7: Administration and final verification.

Each prompt should specify implementation tasks, relevant APIs, security requirements, test cases, acceptance criteria, and reporting requirements.

The AI coding assistant must inspect the existing repository before editing files and must preserve working functionality.

## 13. Suggested Project Structure

Adapt the following structure to the current repository rather than creating duplicate applications.

ASR_FinGamiiedSimulator/
- client/
- server/
- docs/
  - PHASE_WISE_PROMPTS.md
  - API_DOCUMENTATION.md
  - TESTING_REPORT.md
- README.md
- .gitignore

The client and server directories may have different names in the existing project. Keep the existing folder structure if the application already works.

## 14. Local Development Setup

### Prerequisites
- Node.js and npm (local verification used Node 24.21.0 and npm 11.19.0).
- MongoDB local installation or an authorized MongoDB deployment.

### Installation

Install the checked-in client and server dependencies from the repository root:

```bash
npm ci --prefix server
npm ci --prefix client
```

Copy `server/.env.example` to `server/.env`, then set project-specific values:

```powershell
Copy-Item server\.env.example server\.env
```

Backend variables:

| Variable | Purpose | Default / requirement |
|---|---|---|
| `PORT` | Express/Socket.IO HTTP port | `5001` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/asr_fingame` |
| `JWT_ACCESS_SECRET` | Signs access tokens | Development fallback only; production must set a private secret |
| `JWT_REFRESH_SECRET` | Signs refresh tokens | Development fallback only; production must set a private secret (use a different value from the access secret) |
| `JWT_ACCESS_EXPIRES_IN` | Access-token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime | `7d` |
| `CLIENT_URL` | Allowed browser origin for CORS/Socket.IO | `http://localhost:5173` |
| `NODE_ENV` | Runtime mode | `development` |

Set both JWT secrets to distinct, randomly generated values before production use. Production startup fails if either secret is absent. The code does not enforce a minimum length or distinctness, so choose strong values and keep them private. Never commit `server/.env` or real credentials.

### Starting the Application

Start the backend and frontend in separate terminals from the repository root:

```bash
npm run server:dev
```

```bash
npm run client:dev
```

The frontend is served at `http://localhost:5173`; the backend listens on port 5001 and exposes `GET /api/v1/health`. The backend loads `server/.env` and connects to the database selected by `MONGODB_URI`.

### Validation Commands

```bash
npm test
npm run build:client
```

`npm test` runs the backend Vitest/Supertest suite. There is no client test script configured; `npm run build:client` is the client verification command.

Check the terminal logs and browser to confirm that the backend, MongoDB connection, and frontend are working.

## 15. API Documentation

Maintain a current API reference in:

`docs/API_DOCUMENTATION.md`

For each endpoint, document:
- HTTP method and path.
- Purpose.
- Authentication requirements.
- Required role.
- Request parameters and body.
- Successful response.
- Possible error responses.
- Validation rules.
- Relevant automated tests.

Use Swagger / OpenAPI if configured in the application.

The documentation must match the actual registered routes and implemented behavior.

## 16. Security, Privacy, and Responsible Use

- Use virtual money only.
- Do not connect real-money trading or lending.
- Protect student information.
- Apply age-appropriate privacy and consent requirements.
- Use role-based authorization for every protected resource.
- Avoid exposing student identities on public leaderboards.
- Store only the personal information needed for the educational purpose.
- Maintain audit records for sensitive administrative actions.
- Explain that simulated investment gains and losses do not predict actual market performance.

The project should support responsible financial education without encouraging gambling or risky financial behavior.

## 17. Project Status and Completion Criteria

| Area | Current status |
|---|---|
| Phase 0–5 and Phase 7 business APIs | 55 registered; backend integration suite passed |
| Phase 6 multiplayer market APIs | Missing (5 APIs) |
| Backend suite | 108 passed, 0 failed, 0 skipped |
| Client automated tests | Not configured |
| Client production build | Passed |
| Server startup / database / health | Passed in local verification |
| Admin UI | Not implemented |
| 60-API release target | **Not complete** |

See [docs/PROJECT_AUDIT.md](./docs/PROJECT_AUDIT.md) for endpoint-by-endpoint status and remaining release risks. Do not describe the project as complete until the missing APIs and unresolved limitations are addressed and verified.

## 18. Expected Outcome

ASR_FinGamiiedSimulator aims to provide an engaging and accessible way for ASR district students to learn how to budget, save money, manage expenses, understand financial risks, and make responsible financial decisions.

The long-term goal is to help students apply what they learn in the game to everyday financial choices.

**Learn Money. Save Smart. Build Your Future.**