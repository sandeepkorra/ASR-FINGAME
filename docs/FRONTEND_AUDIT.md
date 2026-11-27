# Frontend Audit — Phase 0

**Audit date:** 2026-10-16  
**Scope:** Phase 0 recorded the existing client without changing application behavior. The Phase 1–3 addenda document the subsequent intro, public landing, and authentication-screen updates and their verification.

## Executive summary

At the Phase 0 baseline, the frontend was a small React 18 single-page application built with Vite 5 and React Router 6. It used npm, a single global CSS file with CSS variables and inline component styles, and `lucide-react` for icons. Tailwind was absent at that baseline; Phase 2 adds Tailwind CSS 4 through the Vite plugin. There is still no general-purpose component library or configured client test suite. The client has nine page components, an authentication context, and a shared navbar. API requests are made with `fetch` directly from the context and page components; there is no centralized API client.

The client production build passes, but there is no frontend test script. Phases 2–3 added the public landing and redesigned authentication screens. Browser checks exercised mocked authentication outcomes, validation, role navigation, and narrow viewports. The backend was not running during Phase 3, so real credentials and persistent account creation were not tested. React Router continues to emit two non-fatal v6 future-flag warnings.

No redesign or destructive action was performed. Before any broad visual work, create a Git checkpoint after reviewing the current shared worktree changes.

## Phase 1 addendum — Cinematic opening

A reusable CSS-driven opening experience now appears on the public `/` landing route once per browser tab session. It uses paired red velvet-style curtain panels that translate outward in opposite directions, CSS sunrise/Eastern Ghats-inspired scenery, subtle water-ring and edge-light effects, a tricolour-inspired ribbon, six accurately named national flag illustrations, title/creator credits, and the requested entry button. No external art or animation package was added.

The intro marks the current tab session as seen as soon as it starts, so refreshes and repeated home visits do not trap users. `sessionStorage` matches the existing preference/token storage approach, but is used only for a transient display marker; if storage is unavailable, the intro is skipped rather than blocking the app. Login, registration, protected routes, and auth initialization are not wrapped by the intro. Escape and a visible Skip intro button dismiss it; focus starts on Skip and Tab navigation stays within the two intro actions. The reduced-motion media query presents an immediately opened, static title card.

The international flag selection is intentionally a small, explicitly named subset, not a claim to represent all countries or 195 entities: Japan, Brazil, United Kingdom, Kenya, Canada, and Australia. The selection lives in the `internationalFlags` array in `client/src/components/IntroExperience.jsx` and can be changed there.

### Phase 1 verification

| Check | Result |
|---|---|
| Production build after intro integration | **Passed** — `npm run build --prefix client`; Vite 5.4.21, 1,583 modules, JS 286.20 kB (76.35 kB gzip) and CSS 15.74 kB (4.59 kB gzip) |
| Frontend automated tests | **Unavailable** — `npm test --prefix client` reports the client package has no `test` script; no client test runner was added |
| Intro appears on first `/` visit | **Passed** in browser after clearing its session marker |
| Title and creator credits | **Passed**; exact creator credit rendered |
| Opposite curtain movement | **Passed**; after animation, left panel was translated left and right panel right |
| Enter and Skip actions | **Passed** — click handlers dismissed the intro in-browser. Escape dismissal and focus wrapping were verified with bubbling keyboard events. The browser automation's physical pointer click action stalled waiting for a stable target, so a real pointer click remains to be confirmed manually |
| Reduced motion | **Passed** in browser with `prefers-reduced-motion: reduce`; title was immediately visible and both curtains were in the open state |
| Responsive overflow | **Passed** at 320×568, 375×812, 768×1024, and 1440×900; no horizontal overflow and the entry button remained within viewport bounds |
| Direct `/login` and `/register` navigation | **Passed**; both direct routes rendered without an intro overlay |
| Refresh / repeat visit | **Passed**; after dismissing, reloading `/` in the same tab showed the dashboard without replaying the intro |
| Runtime console | **0 console/page errors** during the fresh-intro viewport run. Two non-fatal React Router future-flag warnings remain |
| Download/asset cost | No new network assets or dependencies; intro art is inline CSS/SVG |

The browser screenshot was inspected during the session; no fabricated image or repository screenshot artifact was created. Authentication success remains unverified because no disposable test credentials were provided and the audit avoided creating a persistent account.

## Phase 2 addendum — Nature-inspired landing page

The public `/` experience is now separate from the authenticated dashboard: signed-out visitors see the landing page, while signed-in users retain the existing dashboard. The landing page includes an Eastern-Ghats-inspired sunrise landscape with layered hills, forest, waterfall, stream/reflections, mist and small flower details; financial-literacy introduction; five learning-skill cards; a three-step explainer; ASR student/teacher community section; Borra-Caves-inspired limestone illustration; and sample missions and badges clearly presented as previews. The art is inline SVG/CSS with no remote photographs, image downloads, or location claims. The landing page has a footer with project purpose, creator credits, and navigation.

The shared navbar retains its authenticated and role-dependent destinations and now has a keyboard-operable mobile menu with `aria-expanded`, an accessible control label, and close-on-navigation behavior. Signed-out navigation adds section links plus the existing login/registration routes. Direct hash navigation bypasses the tab intro so section links do not strand the user behind an opening overlay. Focus-visible styling is explicit, with contrast appropriate to both the light landing page and dark app navigation. A `prefers-reduced-motion` rule minimizes decorative movement.

Tailwind CSS 4 is configured through `@tailwindcss/vite`; existing global CSS remains in place. Tailwind utilities are used alongside the landing page's scoped component styles. No component or animation dependency was added beyond the styling toolchain.

### Phase 2 verification

| Check | Result |
|---|---|
| Production build | **Passed** — `npm run build --prefix client`; Vite 5.4.21 transformed 1,585 modules; CSS 40.34 kB (10.24 kB gzip), JS 308.11 kB (82.84 kB gzip) |
| Production preview startup | **Passed** — `npm run preview --prefix client -- --host 0.0.0.0`; built landing page loaded at Vite preview port 4173 |
| Frontend automated tests | **Unavailable** — `npm test --prefix client` reports there is no `test` script; no test framework was configured |
| Public landing content | **Passed** in browser; heading and all requested section IDs rendered |
| Responsive layout / overflow | **Passed** at 320×900, 375×900, 768×900, 1024×900, and 1440×900; document scroll width matched viewport client width at each size |
| Mobile navigation | **Passed** at 375px; keyboard Enter opened the menu, `aria-expanded` changed to true, links were visible, section navigation worked, and the menu closed after navigation |
| Section navigation / intro | **Passed**; `/#how-it-works` resolved to the section and did not show the intro overlay |
| Login and registration routes | **Rendered** when opened directly; the hero `Start Learning` CTA navigated to `/register` and its form rendered. Forms were not submitted; no disposable account/backend transaction was used |
| Protected route behavior | **Passed** for a signed-out browser; `/simulator` redirected to `/login` |
| Images and fallbacks | No external or bitmap images are used; hero and cave illustrations are inline SVG, so there are no image requests that can fail |
| Selected contrast samples | Hero heading 11.22:1; hero body 5.19:1; primary button 6.60:1; footer text 9.50:1. The landing focus ring uses forest green for contrast on cream; shared dark navigation retains the gold focus ring |
| Reduced motion | **Passed**; browser emulation set decorative petal animation duration to `0.00001s` |
| Runtime console | No new runtime errors observed on the landing page. The two previously noted React Router v6 future-flag warnings remain |
| Dependency audit | `npm audit --prefix client --omit=dev` reports **2 moderate React Router advisories** (open redirect via backslash and SSR hydration constructor injection); the full audit reports **4 total** (3 moderate, 1 high), including existing Vite/esbuild development-server advisories. npm proposes breaking-major upgrades (`react-router-dom` 7.18.4 and Vite 8.3.4); these were not applied as part of a visual landing-page change. Tailwind 4 with its Vite plugin was selected instead of Tailwind 3 to avoid introducing its reported vulnerable dependency tree. |

No authenticated student, teacher, or admin session was available for browser verification. The dashboard and role-aware menu code paths were preserved, but those signed-in flows are not claimed as re-tested by this phase.

## Phase 3 addendum — Login, registration, and role-based navigation

Login and registration now share a nature-inspired auth layout: a readable white form card beside an inline-SVG sunrise/forest illustration, collapsing above the form on mobile. Existing `/api/v1/auth/login` and `/api/v1/auth/register` requests and the existing access/refresh-token storage and context updates are preserved. Login accepts an email or username; registration offers only Student and Teacher/Facilitator. The backend remains the authority for role assignment and rejects public admin registration; the client additionally validates the selected role before sending.

Forms have explicit associated labels, autocomplete hints, required/format/length checks, password visibility toggles, keyboard-visible focus, live error/success messages, and loading/disabled states. A synchronous submission guard prevents duplicate requests before React updates the disabled button. Displayed login/registration errors are selected from known status codes and use static safe copy rather than printing arbitrary backend response text; unexpected service failures are generic. Successful student, teacher, and admin logins retain the existing shared `/` dashboard destination. Role-aware navigation continues to expose the teacher scenario builder to teacher/admin accounts. There is no separate admin frontend dashboard, so no new role-specific route was invented.

### Phase 3 verification

| Check | Result |
|---|---|
| Production build | **Passed** — `npm run build --prefix client`; Vite 5.4.21 transformed 1,587 modules; CSS 47.79 kB (11.74 kB gzip), JS 318.45 kB (85.95 kB gzip) |
| Frontend automated tests | **Unavailable** — `npm test --prefix client` reports there is no `test` script |
| Backend availability | **Unavailable** — `GET http://localhost:5000/api/v1/health` could not connect; no real credentialed login or account creation was attempted |
| Form UI and responsive layout | **Passed** in browser at 320px and 375px; no horizontal overflow; registration fields stack on narrow screens |
| Registration validation | **Passed** with malformed email; clear message displayed and focus returned to the invalid field |
| Password visibility and keyboard operation | **Passed** in browser; keyboard tab sequence reached identifier, password, visibility control, and submit; Enter toggled visibility and submitted a successful mocked login |
| Duplicate submission / loading | **Passed** with an intentionally delayed mocked 401; submit button was disabled while pending and only one request was issued |
| Backend error display | **Passed** with mocked 401 and 409 responses containing deliberately sensitive-looking text; fixed user-safe messages were shown and raw response content was not displayed |
| Registration role restriction | **Passed**; only `student` and `teacher` options are initially available. An injected `admin` option was rejected by client validation and caused no registration request |
| Mocked success and role navigation | **Passed** for student, teacher, and admin login responses; all use the existing `/` dashboard, with builder navigation absent for students and present for teacher/admin. A mocked teacher registration also submitted `role: "teacher"`, showed success, and redirected to `/` |
| Unauthenticated route protection | **Passed**; a signed-out request for `/simulator` redirected to `/login` |
| Existing bilingual behavior | Auth labels continue to use the existing English/Telugu translations; supplementary helper and safe error messages are English-only |
| Existing server auth tests | **Not run**; their setup clears users and refresh tokens in the dedicated Mongo test database. The server was unavailable, so backend valid/invalid credentials were not independently exercised in this phase |

Browser success/error checks used intercepted mock responses; they verify client request, loading, message, and navigation behavior, not live credential acceptance. Real-backend acceptance still requires starting the backend with a safe test database and using disposable credentials. The backend's existing auth tests cover student/teacher registration, rejected public admin registration, duplicate registrations, valid/invalid login, and suspended-account login, but were not rerun here.

## Existing frontend structure

### Framework, tooling, and styling

| Concern | Existing implementation |
|---|---|
| UI framework | React `^18.3.1` |
| Language / modules | JavaScript JSX, ES modules |
| Package manager | npm; `client/package-lock.json` is present |
| Build / dev server | Vite `^5.4.8` with `@vitejs/plugin-react`; installed build reported Vite 5.4.21 |
| Entry point | `client/index.html` loads `client/src/main.jsx`; `main.jsx` mounts `App` and imports the global stylesheet |
| Routing | `react-router-dom ^6.26.2`; `BrowserRouter`, `Routes`, `Route`, `Navigate` |
| CSS architecture | One `client/src/index.css` containing global reset, design tokens, shared component classes, and responsive rules; many page components also use inline styles |
| Tailwind | Added in Phase 2: Tailwind CSS 4 through the Vite plugin; scoped landing styles coexist with the global CSS |
| Component library | No general component library found. `lucide-react ^0.446.0` provides icons |
| API development proxy | Vite proxies `/api` to `http://localhost:5000` |
| Client test runner | None configured; no client test script or client test files found |

The global CSS defines the dark slate/emerald palette, typography variables, layout, cards, buttons, forms, badges, alerts, navbar, and breakpoints at 768px and 420px. No duplicate class selectors were found in the single stylesheet during this inspection. Inline styles are common, so visual changes may currently require editing multiple components rather than a shared style layer.

### Pages and routes

| Route | Page | Current role/access behavior | Audit notes |
|---|---|---|---|
| `/` | `DashboardPage` | Public; authenticated dashboard is retained | Nature-inspired financial-literacy landing for signed-out users; existing virtual-finance dashboard for signed-in users |
| `/login` | `LoginPage` | Public | Email/username and password form |
| `/register` | `RegisterPage` | Public | Student/teacher signup, language selection, school field |
| `/simulator` | `SimulatorPage` | Authenticated | Simulation and monthly financial actions |
| `/portfolio` | `PortfolioPage` | Authenticated | Portfolio, trading, savings goals |
| `/scenarios` | `ScenariosPage` | Authenticated | Educational events/scenarios and learner decisions |
| `/classrooms` | `ClassroomsPage` | Authenticated | Student classroom join; teacher/admin classroom management UI |
| `/teacher/scenarios` | `TeacherScenarioBuilderPage` | Authenticated route; component additionally checks teacher/admin | Teacher scenario creation, editing, publishing |
| `/profile` | `ProfilePage` | Authenticated | Profile view/update |
| `*` | No dedicated page | Redirects to `/` | Unknown paths are silently redirected instead of showing a not-found page |

There is no admin dashboard/control-panel page. The backend admin APIs do not currently have a corresponding frontend route. The teacher scenario page performs its own role check; the top-level `ProtectedRoute` only checks whether a user is signed in. Navbar visibility is role-aware for the scenario builder, but most authenticated destinations are shown for every signed-in role.

### Shared components, auth, and API access

- Shared components: `Navbar`, `AuthPageLayout`; `AuthProvider`/`useAuth` context.
- The auth context holds user, access token, refresh token, language, and loading state. Access and refresh tokens, preferred language, and current simulation ID are stored in `localStorage`.
- Initial token restoration fetches `/api/v1/users/me`; the context implements refresh, login, registration, logout, and profile update.
- Role labels and teacher/admin builder navigation are shown by the navbar. Teacher/admin behavior is additionally checked in the teacher scenario builder and classroom page.
- Public registration does not offer an admin role; the client request helper also rejects roles outside `student` and `teacher`. Admin accounts are provisioned by the backend's authorized workflow.
- API requests use native `fetch` from `AuthContext.jsx` and individual pages. Authorization headers, parsing, and error handling are repeated in those call sites; there is no shared request/response helper.
- The logout handler continues local cleanup even when the logout request fails. This is resilient for local state, but server revocation failure is not surfaced to the user.

### Existing frontend files

- Pages: `DashboardPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx`, `SimulatorPage.jsx`, `PortfolioPage.jsx`, `ScenariosPage.jsx`, `ClassroomsPage.jsx`, `TeacherScenarioBuilderPage.jsx`.
- Shared UI: `components/Navbar.jsx`, `components/AuthPageLayout.jsx`.
- App/auth: `App.jsx`, `main.jsx`, `context/AuthContext.jsx`.
- Styles: `index.css`, `landing.css`, `auth.css`.
- Build config: `vite.config.js`.

## Phase 0 baseline visual and behavior observations

### Browser checks

- The public dashboard and direct `/login` and `/register` routes rendered.
- Navigation links between the public routes are present. The register page includes a link back to login; the navbar has login/register links when signed out.
- A browser screenshot was captured during the mobile registration-page inspection. It is a session/browser artifact and was not added to the repository.
- At a 375px viewport, the dashboard document width was 360px and the registration document width was 360px; the difference from `innerWidth` is consistent with the browser's scrollbar gutter, not horizontal overflow.
- At a 320px viewport, the original registration document width was 305px and the two side-by-side email/username fields measured about 108px each. There was no horizontal overflow, but the original two-column form was cramped at this width; Phase 3 now stacks those fields on narrow screens.
- The earlier shared-browser snapshot contained repeated `ERR_CONNECTION_REFUSED` network events while the backend was unavailable. After starting Vite, route navigation rendered and the current console observations were two non-fatal React Router future-flag warnings (`v7_startTransition` and `v7_relativeSplatPath`). API-backed success states were not checked.

### Visual issues and opportunities

1. The public dashboard presents fixed values such as ₹3,000 monthly income and ₹2,000 emergency target alongside the account balance; these should be clearly labeled as examples/recommendations or sourced from actual user/simulation data.
2. Balance fallbacks use `user?.virtualCash || 5000`, which displays ₹5,000 when an authenticated balance is exactly zero. This should be reviewed when the dashboard is next improved.
3. The registration form keeps email/username and role/language in two columns at all widths. At 320px the fields are narrow; a small-screen single-column breakpoint would improve usability.
4. Many translated controls coexist with English-only explanatory copy. Telugu/English support is present but localization coverage is partial.
5. Unknown routes redirect home without a not-found explanation.
6. Components use substantial inline presentation styles, making consistent spacing, typography, and responsive refinements harder to maintain.
7. The browser emitted two React Router v6 future-flag warnings. No current route-rendering JavaScript exception was observed in the final browser navigation.

No obvious duplicate selectors were found in the original stylesheet. This baseline inspection was limited to the current pages and tested viewports; it is not a complete browser/device/accessibility audit.

## Phase 0 baseline test and build results

| Command/check | Result |
|---|---|
| `npm test --prefix client` | **Unavailable:** npm exited with “Missing script: test.” No frontend test suite is configured. |
| `npm run build --prefix client` | **Passed:** Vite 5.4.21 transformed 1,582 modules and emitted the production assets successfully. |
| Landing, login, registration rendering | **Passed for route rendering** in the shared browser; no account submission performed |
| Authenticated dashboard and role workflows | **Not verified end to end:** no safe test credentials were supplied and no signup was performed |
| Responsive viewport check | **Passed for horizontal overflow** at 375px and 320px on dashboard/registration; narrow registration fields remain a usability issue |

These are Phase 0 baseline results; later phase results are recorded in their addenda. A Vite build or mocked browser response does not substitute for a runtime API integration check. Phase 3 could not exercise real credentials because the backend health check was unavailable.

## Requested pages: current state and next treatment

| Page / feature | Current state | Recommended treatment |
|---|---|---|
| Public landing and signed-in dashboard | Phase 2 landing exists for signed-out users; signed-in dashboard retains static summary values and roadmap; language coverage is partial | Preserve the new public landing; clarify dashboard demo figures and use real data where available |
| Login | Phase 3 auth design and client handling implemented; live backend acceptance unverified | Start backend with a safe test database and verify real student/teacher/admin accounts and status errors |
| Registration | Phase 3 auth design, validation, and student/teacher-only role handling implemented; live backend acceptance unverified | Verify real student/teacher account creation using disposable test identities |
| Student simulator | Exists | Improve readability and responsive forms/charts after API contract mapping |
| Portfolio/savings goals | Exists | Improve responsive presentation and clarify virtual-only balances |
| Scenarios/events | Exists | Improve completion/progress states and bilingual copy |
| Classrooms | Exists for student and teacher workflows | Review role-specific information hierarchy and mobile roster/assignment layouts |
| Teacher scenario builder | Exists; teacher/admin guarded in page | Improve editor feedback and accessible form interactions |
| Profile | Exists | Improve form feedback/accessibility; preserve profile fields and auth behavior |
| Admin control panel | Not present | Add only after an explicit scope decision; use the existing admin APIs and enforce route-level authorization |
| Not-found route | Not present; wildcard redirects home | Add an explicit 404 route without changing existing valid paths |

## Phased implementation plan

Phases 1–3 now provide the cinematic introduction, a dedicated public landing page, and nature-inspired login/registration screens. The authenticated application and its existing page visuals remain otherwise unchanged.

1. **Phase 1 — Cinematic intro (implemented):** reusable CSS/SVG opening on `/`, reduced-motion support, Escape/Skip/Enter actions, and session-scoped replay prevention.
2. **Phase 2 — Nature-inspired public landing (implemented):** responsive hero, financial learning sections, SVG landscape/cave illustrations, accessible mobile navigation, and distinct signed-in dashboard behavior.
3. **Phase 4 — Stabilize frontend foundations:** add a client test runner and persistent smoke tests for routing/auth context; define shared API request/error handling; exercise auth against a safe test backend; preserve current route contracts.
4. **Phase 5 — Responsive and accessible refinement:** review existing pages at phone, tablet, and desktop breakpoints; improve labels/validation and reusable style tokens.
5. **Phase 6 — Student experience:** improve dashboard accuracy and clarity, then simulator, portfolio, and scenario learning/progress views. Reuse existing APIs and preserve virtual-money semantics.
6. **Phase 7 — Teacher experience:** refine classrooms, assignments, analytics presentation where available, and scenario authoring/publishing. Keep teacher/admin authorization consistent with server permissions.
7. **Phase 8 — Administration and release UI:** decide whether an admin control panel is in scope; if approved, implement against the existing admin APIs, with route guards, audit-aware confirmations, and tests.
8. **Phase 9 — Integration and acceptance:** add browser E2E coverage for signed-out, student, teacher, and admin workflows; test bilingual flows, unknown routes, responsive layouts, error states, and production preview. Track and upgrade the vulnerable React Router/Vite dependencies in a separately tested dependency change.

Before each broad visual phase, create a Git checkpoint/branch after reviewing the worktree; this repository already has unrelated/shared changes, so avoid blanket resets or replacing existing files.

## Checkpoint / safety guidance

No backup copy was made; Phases 1 and 2 add dedicated components/styles while preserving the existing authenticated pages and routes. Before another major redesign, review `git status`, checkpoint only the intended frontend files, and keep unrelated worktree changes untouched. The audit report records the baseline; no existing feature was intentionally removed.
