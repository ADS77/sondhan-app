# CLAUDE.md — Sondhan Mobile
 
Cross-platform (Android + iOS) mobile client for the existing **Sondhan** blood donor discovery platform (Bangladesh and South Asia).
This file is the source of truth for how to work in this repo. The phased plan lives in `docs/ROADMAP.md`. UI work follows `docs/DESIGN_TO_CODE.md` (see §7).
 
- **Repo:** `sondhan-mobile` (separate from backend)
- **Backend source:** `/data/pet-projects/sondhan/service/Blood-Donor-Finder` (Spring Boot). Build and run it when needed.
- **Designs:** `design/` at the repo root (Claude Design HTML exports, e.g. `Login.dc.html`, `Main.dc.html`). Read-only.
- **Users:** individual donors and organizations (hospitals, blood banks, NGOs), with access driven by backend roles/permissions
---
 
## 0. Golden Rules
 
1. **Ask, never assume.** If anything is unclear (contracts, scope, behavior, design), stop and ask the owner. Do not guess and do not overthink.
2. **Backend is the source of truth.** Mobile owns presentation, interaction, client state, secure local persistence, and device capabilities. It never reimplements business rules, search algorithms, state-transition validation, or authorization.
3. **Never invent API contracts.** Read the backend controller, DTOs, and security config first. If something is missing, document the gap and ask.
4. **Build incrementally.** One small task at a time: implement, validate, report, continue. Never implement a whole phase in one change.
5. **Inspect before modifying.** Check structure, git status, package versions, and existing code. Never overwrite existing work. Make the smallest appropriate change.
6. **No unrelated refactors.** Do not rename modules or change conventions without clear benefit.
7. **Security first** (see §8).
8. **Plan first for non-trivial tasks.** Outline the approach and wait for approval before large or architectural changes.
9. **Strict pixel mapping.** UI must reproduce the Claude Design reference exactly, following `docs/DESIGN_TO_CODE.md` (see §7). No redesigning, no "close enough".
---
 
## 1. Commands
 
Fill in and keep current during Phase 0/1 (leave unknowns as TODO, do not guess):
 
```bash
# App
npx expo start --dev-client      # run with development build (Expo Go is NOT enough, see §9)
npx expo run:android             # local Android build
# Checks (run before declaring a task done)
npx tsc --noEmit
npx expo lint
npm test -- --runInBand
# Backend (TODO: confirm build/run commands from the backend repo)
```
 
If a command is not configured, say so. Never claim a pass that did not happen.
 
---
 
## 2. Tech Stack (use unless a documented incompatibility forces otherwise)
 
| Concern | Choice |
|---|---|
| Framework | React Native + Expo, TypeScript (strict) |
| Navigation | Expo Router |
| HTTP | Axios (single centralized client) |
| Server state | TanStack Query |
| Client state | Zustand (never duplicate server data here) |
| UI | React Native Paper only where it can match the design exactly; otherwise custom components (see §7) |
| Forms / validation | React Hook Form + Zod |
| Local DB | Expo SQLite |
| Secrets | Expo SecureStore |
| Location / Maps | Expo Location / React Native Maps |
| Push | **TBD in Phase 0** (see §4: must match what the backend actually sends) |
| i18n | English + Bengali, **not now, introduced later** (library TBD, do not set up yet) |
| Tests | Jest, React Native Testing Library, Maestro (E2E) |
| Build / CI | EAS Build, GitHub Actions (CI not needed now, implemented later) |
 
Dependency discipline: install Expo-native packages with `npx expo install`. Before adding any package, check it is not already covered, is Expo-compatible and maintained, and justify it. No duplicate libraries for the same job.
 
---
 
## 3. Architecture
 
Layered, feature-oriented, API-driven.
 
```
Presentation (app/ screens, components)   UI only. No business rules, no DB access.
Application  (feature hooks)              Query/mutation orchestration, client state.
Data         (repositories)               Remote (Axios) + Local (SQLite), DTO mapping, cache policy.
Core         (src/core)                   HTTP, auth storage, DB init, query client, config, errors, logging.
```
 
```
sondhan-mobile/
├── app/                      # Expo Router routes
│   ├── (auth)/               # login, register, verify-otp
│   └── (app)/                # role/permission-gated areas: donor, organization, notifications
├── design/                   # Claude Design HTML exports (READ-ONLY)
├── src/
│   ├── core/                 # api, auth, database, config, query, storage, errors
│   ├── features/             # authentication, donor, organization, donor-search,
│   │                         # donation-request, donation-history, notification, profile
│   ├── components/           # common, forms, layout, feedback
│   ├── theme/ constants/ hooks/ types/ utils/
├── docs/                     # see §10
└── app.json, eas.json, package.json, tsconfig.json, eslint.config.js, .prettierrc, .env.example
```
 
Each feature owns its API functions, repository, hooks, types, Zod schemas, and components. Do not create empty folders or abstractions before they are needed.
 
---
 
## 4. Product Scope and Integration
 
**Goals:** donor registration/profile/availability; nearby donor discovery by blood group; donation requests; notifications; organization workflows; basic offline reads; secure, responsive UX.
 
**Non-goals (MVP):** replacing or duplicating the backend; a separate mobile backend; reimplementing discovery logic; direct access to PostgreSQL/Elasticsearch/Redis/Kafka/MinIO; continuous background location; offline write queues; separate native apps; a new auth system without reviewing the existing one.
 
### Features (all behavior defined by the backend)
 
- **Auth:** login, registration, OTP (only if backend supports it), session validation, token refresh, logout (revoke server session), expiry handling.
- **Donor:** dashboard, profile, availability, donation history, backend-provided eligibility.
- **Discovery:** nearby search; filters for blood group, radius, availability; pagination; list + map; foreground location only with manual fallback; handle permission denial; **never expose exact donor coordinates**.
- **Organization:** dashboard, profile, org-scoped search, request management. An org can have multiple authorized users; never assume 1 org = 1 user.
- **Donation requests:** create, list, details, respond, status, history, prevent duplicate submissions.
- **Notifications:** inbox, read/unread, push registration, deep links, device deregistration on logout. No unnecessary sensitive donor data in payloads.
### Roles and permissions
 
Do not hard-code "donor vs organization" as the only model. The backend uses dynamic roles and permissions. In Phase 0, map the real role/permission model, then gate screens and actions on what the backend returns. Donor and organization are default layouts, not the authorization mechanism. Locally stored roles are never authorization.
 
### Backend integration protocol
 
Before implementing any feature:
 
1. Find the controller and endpoint mapping.
2. Read request and response DTOs.
3. Read authorization requirements (Spring Security, roles, token and session handling).
4. Read error response shapes.
5. Implement from the **actual** contract.
If source or spec is unavailable: stop, document what is missing, ask.
 
API client: one Axios instance, configurable base URL, auth interceptor, token refresh with **no concurrent refreshes** and rotation handling, timeouts, normalized errors, cancellation, pagination, typed DTOs. Prefer generating types from OpenAPI when a usable spec exists. Do not silently change backend contracts or add duplicate endpoints; any backend change needs a documented reason. Verify the real auth flow (token type, OTP/phone-first login, refresh mechanism) before writing auth code.
 
**Push notifications:** Expo Notifications returns an Expo push token by default, but the backend may send via FCM directly. Check how the backend sends and which device-token format it expects, then **ask the owner** before choosing the mobile push approach.
 
Inventory lives in `docs/api/backend-integration-inventory.md`.
 
---
 
## 5. Offline (basic, read-only)
 
- **Cacheable:** own profile, previously retrieved search results and permitted donor details, donation history, notification inbox.
- **Online-only (no queueing in MVP):** login/registration, new searches, creating requests, updating availability, responding to requests, account changes.
- **Tools:** TanStack Query for server-state caching, SQLite for persistent data, repository pattern for remote/local access.
- **Cache metadata per record:** owner user ID, cached-at, expires-at, schema version.
- **Default TTLs (configurable):** profile 24h, search 15m, donor details 15m, history 1h, notifications 15m.
- **Privacy:** minimize cached PII, no unnecessary precise coordinates, clear account data on logout, prevent cross-account leakage, show stale-data indicator, cached data is never authoritative.
---
 
## 6. UI/UX, Performance
 
Light theme first. **The visual design is defined by the Claude Design exports, not by this file or by library defaults.** Any color, typography, spacing, or style value listed elsewhere (including earlier brand tokens such as primary `#C62828`) is a placeholder; the values extracted from `design/` override it.
 
- Centralized theme, reusable components, accessible touch targets (minimum 44dp), keyboard handling.
- Explicit loading, empty, and error states; confirmation dialogs for important actions; pull-to-refresh where appropriate.
- No emojis as icons. Animations only where the design specifies them; if unclear, ask.
- **i18n is deferred.** Do not set up i18n infrastructure or Bengali support until the owner asks.
- **Performance and resilience:** test on a low-end Android device and slow networks. Sensible timeouts and retry defaults, cap image sizes, paginate lists, avoid unnecessary re-renders.
---
 
## 7. Design Fidelity (Strict Pixel Mapping)
 
Designs were made in Claude Design and exported as HTML pages (e.g. `Login.dc.html`, `Main.dc.html`) into `design/`. **Read `docs/DESIGN_TO_CODE.md` before building or changing any UI, and follow it exactly.** It overrides any generic UI preference in this file.
 
**Standard:** every screen reproduces its design reference exactly: colors, font family/size/weight/line height, spacing, sizes, radii, icon sizes, alignment, element order, and copy. Where a flex layout makes exact dp impossible, stay within 1dp and state why. Only platform rendering differences (font anti-aliasing, iOS shadow vs Android elevation) are accepted. Everything else that differs is a defect.
 
### Source of truth
 
- `design/` is **read-only**. Never edit it.
- The HTML/CSS is the source of **exact values**. PNG renders of each page in `docs/design/rendered/` (generated with headless Chromium at the design's frame width) are the **visual reference** for comparison.
- Never copy HTML/CSS structure, class names, or web units into React Native. Translate to flexbox, `StyleSheet`, and dp.
- The `.dc.html` format is not assumed to be standard. Inspect one file first and report how it is structured before extracting anything.
- If a design is missing, ambiguous, shows multiple states in one file, or conflicts with anything in this repo: **stop and ask.** The design wins visually; flag the conflict.
### Order of work (do not skip ahead)
 
1. Render every design page to PNG; map each page to a route.
2. Extract tokens into `src/theme/` and document them in `docs/design/TOKENS.md`. **Owner reviews before continuing.**
3. Inventory assets (icons, images, fonts); request SVG/image exports for anything not available. Ask before substituting a font or icon.
4. Build shared components (all states, theme tokens only).
5. Build screens one at a time.
### Hard rules
 
- **Tokens only.** No raw hex colors, no magic numbers, no inline design values in screens. Every value comes from `src/theme/`. If the design needs a new value, add a token.
- **Shared components first.** A one-off component is allowed only if the pattern appears once in the whole design.
- **React Native Paper** may be used only if it can be themed/overridden to match the design exactly. Otherwise build a custom component. Never accept a library default that differs from the design.
- **No redesigning, no improving, no reinterpreting.** Suggestions go in the report, not in the code.
- **Screens stay thin:** layout and composition only. Logic stays in feature hooks and repositories. Do not change business logic or API behavior while doing UI work.
- **States:** every screen needs loading, empty, error, validation, offline/stale, and small-width variants. States with no design reference use existing shared components and are listed as "undesigned" for owner review.
- Do not add a UI or animation library to chase a detail without asking.
### Mandatory verification loop (per screen)
 
1. Read the reference render and note layout, spacing, type styles, colors, icons.
2. Implement with tokens and shared components only.
3. Run the app and capture a screenshot at the design's frame width.
4. **Compare against the reference and write a concrete mismatch list** (e.g. "title 2dp too high", "radius 12 vs 16", "icon 20 vs 24", "section gap 20 vs 24"). "Looks the same" is never an acceptable result.
5. Fix every mismatch, re-capture, repeat until only accepted platform differences remain.
6. Check the required states and one additional device size.
7. Save the final screenshot to `docs/design/implemented/<screen>.png`.
8. Update `docs/IMPLEMENTATION_STATUS.md` and send the screen completion report from `docs/DESIGN_TO_CODE.md`.
If screenshots cannot be captured in the current environment, say so and ask the owner for screenshots. **Never claim fidelity without comparing.** A screen is not done until the loop is complete.
 
---
 
## 8. Security Rules
 
Never:
- commit credentials or secrets (`EXPO_PUBLIC_*` is public config only)
- store tokens outside SecureStore (never AsyncStorage)
- log tokens, credentials, or sensitive personal data
- bypass backend authorization or trust locally stored roles
- expose exact donor coordinates without authorization
- disable TLS validation in production
- treat cached data as authoritative
Always: revoke the server session on logout, clear account-scoped cache on logout, return to login when refresh fails.
 
---
 
## 9. Environments, Build, CI
 
- **Environments:** Development (local/staging backend), Preview (QA backend), Production (HTTPS API). Production config must never point at dev infra. Use EAS environment variables for cloud builds.
- **Dev connectivity:** Android emulator reaches host at `10.0.2.2`; physical Android needs the LAN IP (localhost is the phone itself); iOS simulator can use localhost; production uses the HTTPS domain.
- **Development builds required.** Push notifications and `react-native-maps` (Google Maps API key on Android) do not work in Expo Go. Use an EAS development build or `expo run:android`.
- **Machine:** Ubuntu, Node LTS matching the Expo SDK, npm, Android Studio. iOS builds go through EAS cloud.
- **EAS profiles:** development (dev client, internal), preview (internal QA), production (signed; Play internal testing / TestFlight).
- **CI (GitHub Actions):** not needed now, will be implemented later.
- **Branches:** `main`, `dev`, `feature/*`, `fix/*`, `release/*`. One task per branch.
---
 
## 10. Quality Gates, Git, Tracking
 
**Done means:** tsc, lint, and tests pass (those that are configured), acceptance criteria met, docs updated, and for UI work the §7 verification loop completed. Never mark a task complete if code does not compile or tests fail.
 
Code standards: no unjustified `any`; no unused dependencies; no duplicate API clients; no business logic in screens; no hardcoded URLs or credentials; no stray `console.log`; no ignored TS errors without explanation; no globally disabled ESLint rules; no `useEffect` for derived state; no unhandled promise rejections; no inaccessible controls. Every task includes relevant tests.
 
**Git:** do not commit or push unless asked. Keep changes focused and reviewable. Never overwrite uncommitted user work.
 
### Docs to maintain
 
```
docs/
├── ROADMAP.md                    # phased plan and task details
├── DESIGN_TO_CODE.md             # strict pixel-mapping workflow (mandatory for UI work)
├── IMPLEMENTATION_STATUS.md      # completed / in-progress / blocked, test results, known issues, decisions, next task
├── DEVELOPMENT_GUIDE.md
├── design/                       # rendered/, implemented/, TOKENS.md, NOTES.md
├── api/backend-integration-inventory.md
└── architecture/                 # ADRs for long-term decisions (001-mobile-stack, 002-authentication,
                                  # 003-offline-storage, 004-api-integration, ...)
```
 
Update `IMPLEMENTATION_STATUS.md` after every completed task. Write an ADR for decisions with long-term consequences (push approach, auth flow, i18n library, etc.).
 
### Completion report (after every task)
 
```
TASK: [ID and name]
STATUS: Completed / Blocked / Partially Completed
CHANGES: files created, files modified, dependencies added
IMPLEMENTATION: what was built, key technical decisions
TESTING: commands run, results, failures
RISKS: limitations, outstanding dependencies, backend changes required
NEXT TASK: [recommended next task]
```
 
For UI tasks, also include the screen completion report defined in `docs/DESIGN_TO_CODE.md`.
 
---
 
## 11. Where to Start
 
Follow `docs/ROADMAP.md`. The first execution is **discovery only**: inspect this repo, the `design/` folder, and the backend; produce the discovery report; identify Expo SDK and Node compatibility; propose dependencies and structure; then **wait for approval**. Do not start Phase 1 until the owner approves, and do not move to the next phase until the current phase's acceptance criteria are met.
 
**Core principle:** the backend owns business logic and authoritative data; the design owns how it looks; the mobile app is a modular, secure, maintainable client that matches both. Build incrementally, validate every step, never trade correctness for speed.
 