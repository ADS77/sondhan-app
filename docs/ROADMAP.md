# Sondhan Mobile — Roadmap

Place this file at `docs/ROADMAP.md`. Rules and standards live in `CLAUDE.md`; this file holds the phased plan.

**Working rules**
- One task at a time: implement, validate, report (see completion report in `CLAUDE.md`), update `docs/IMPLEMENTATION_STATUS.md`.
- Every task needs: clear scope, expected files, acceptance criteria, tests.
- Do not start a phase until the previous phase's acceptance criteria are met.
- Ask the owner when anything is unclear. Never invent backend contracts.

---

## Phase 0 — Discovery (no feature code)

| Task | Scope |
|---|---|
| 0.1 | Inspect the `sondhan-mobile` repo: files, Expo config, Node and package versions, dependencies, git status. Do not overwrite existing work. |
| 0.2 | Inspect the backend at `/data/pet-projects/sondhan/service/Blood-Donor-Finder`: auth controllers and DTOs, token and session handling, Spring Security config, role/permission model, user/donor/organization/donation-request/notification APIs, OpenAPI config. Build and run it if needed. |
| 0.3 | Write the backend integration report (`docs/api/backend-integration-inventory.md`): endpoint inventory, request/response examples, auth flow, role/permission mapping, how push notifications are sent and which device-token format is expected, missing capabilities, backend changes required for mobile. |
| 0.4 | Identify Expo SDK and Node compatibility; propose exact dependencies, i18n library, push approach, and initial structure. **Wait for approval.** |

Acceptance: existing backend behavior understood; no undocumented API assumptions; no unnecessary backend changes; open questions listed for the owner.

## Phase 1 — Foundation

Order (each item is its own task with validation):

1. Expo project init (Android package ID, iOS bundle ID, scheme)
2. TypeScript strict config and path aliases
3. Environment config (dev / preview / production), `.env.example`, EAS env vars
4. Expo Router
5. Theme and design tokens; shared button, input, loading, error state
6. i18n setup (English + Bengali)
7. Root providers (QueryClient, Paper, init flow, error boundary)
8. ESLint and Prettier
9. GitHub Actions CI
10. Development build verification (not Expo Go)
11. Docs and progress tracking

Acceptance: app starts; Android build config works; iOS config valid; API base URL configurable; no secrets committed; production config does not point at dev infra; Expo dependency checks pass; no unnecessary dependencies.

## Phase 2 — API and Data Infrastructure

| Task | Scope |
|---|---|
| 2.1 | Centralized Axios client: base URL, timeout, headers, error normalization |
| 2.2 | SecureStore adapter: store/clear access and refresh tokens, handle storage failures |
| 2.3 | Query infrastructure: retry, cache, invalidation conventions |
| 2.4 | SQLite: init, sequential migrations, schema versioning, cache metadata |
| 2.5 | Error handling: API/network/validation/auth errors, user-friendly messages, no sensitive details |

Acceptance: test request succeeds against a reachable dev backend; tokens survive restart; migrations repeatable; server data not duplicated in Zustand; errors handled consistently.

## Phase 3 — Authentication

| Task | Scope |
|---|---|
| 3.1 | Login (from the actual contract): repository, mutation, screen |
| 3.2 | Registration: form, validation, endpoint, verification workflow |
| 3.3 | OTP verification (only if supported): form, resend, errors |
| 3.4 | Session management: restore, validate, refresh (no concurrent refreshes), refresh failure, server-side logout |
| 3.5 | Role/permission-based navigation: load current user, resolve backend roles/permissions, donor and organization layouts, route protection |

Acceptance: auth works end to end against the existing backend; expired sessions handled; unauthorized users cannot reach protected functionality.

## Phase 4 — Donor Experience

4.1 Dashboard (greeting, blood group, availability, donation summary, actions) · 4.2 Profile view/edit (+ image if supported) · 4.3 Availability management (show backend validation errors, refresh queries) · 4.4 Donation history (pagination, empty/loading states)

Acceptance: donor workflows use existing APIs; no business rules implemented on mobile.

## Phase 5 — Donor Discovery

5.1 Location (foreground permission, denial handling, manual location) · 5.2 Search (blood group, distance, availability, pagination, empty state) · 5.3 Donor list (card, distance, availability, navigation) · 5.4 Map (approximate markers, list/map toggle, radius, loading/error states)

Acceptance: backend performs authoritative search; exact donor coordinates not exposed; works with GPS and manual location.

## Phase 6 — Organization Experience

6.1 Dashboard · 6.2 Profile (authorized fields only) · 6.3 Org donor discovery · 6.4 Request management (create, view, permitted state updates, history) · 6.5 Member permissions (only per backend capability)

Acceptance: org users only reach authorized operations; backend enforces permissions.

## Phase 7 — Notifications

7.1 Push registration (permission, device token per the approved approach, token updates, deregister on logout) · 7.2 Inbox (read/unread, pagination, empty states) · 7.3 Push handling (foreground, background, tap, deep links)

Acceptance: push works in development builds; notification references authorized via backend; no unnecessary sensitive data in payloads.

## Phase 8 — Offline Support

8.1 Repository abstraction (interfaces, remote and local sources) · 8.2 Profile caching · 8.3 Search caching with expiry and stale indicator · 8.4 History and notification caching, cleanup · 8.5 Account isolation (owner-scoped cache, clear on logout)

Acceptance: previously retrieved data available offline; online-only operations require connectivity; expiry works; sensitive data minimized.

## Phase 9 — Quality Assurance

9.1 Unit tests (utils, validation, state, error normalization, cache utils) · 9.2 Integration tests (auth flow, API, SQLite, repositories) · 9.3 E2E with Maestro (login, donor registration, discovery, requests, org workflows, logout) · 9.4 Security review (token storage, sessions, role access, sensitive caching, network security, dependency vulnerabilities) · 9.5 Device testing (Android emulator, **low-end physical Android**, iOS simulator, physical iOS if available), including slow network and Bengali rendering

## Phase 10 — Production Release

10.1 Release config (production env, icons, splash, versioning, signing) · 10.2 Android (EAS production build, Play internal testing, store prep) · 10.3 iOS (EAS production build, TestFlight, store prep) · 10.4 Final verification (auth, API connectivity, push, maps, offline, performance, privacy)

---

## Definition of Success

Runs on Android and iOS; authenticates against the existing backend; supports donors and organizations; location-based discovery and request workflows; push notifications; basic offline access; privacy and security upheld; automated tests and CI/CD; deployable via Google Play and the App Store.