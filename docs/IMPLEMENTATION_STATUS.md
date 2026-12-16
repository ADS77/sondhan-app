# Implementation Status

Last updated: 2026-11-20
Current phase: **Phase 2 — Authentication (2.1 complete)**
Next recommended task: Phase 2.2 — login and OTP screens (route groups, redirects, forms)

## Progress

| Phase | Task | Status | Notes |
|---|---|---|---|
| 0 | 0.1 Inspect mobile repo | ✅ Completed | Directory was empty; not a git repo |
| 0 | 0.2 Inspect backend | ✅ Completed | Controllers, DTOs, security, auth flow, migrations reviewed |
| 0 | 0.3 Backend integration report | ✅ Completed | `docs/api/backend-integration-inventory.md` |
| 0 | 0.4 Expo/Node compatibility | ✅ Completed | Node upgraded to 22.23.5; Expo SDK 58 supported |
| 0 | 0.5 Dependency/structure proposal | ✅ Completed | `docs/DISCOVERY_REPORT.md` §5 |
| 1 | 1.1 Initialize Expo app | ✅ Completed | Expo SDK 58.0.26, RN 0.88.1, React 19.3.0, TS 6.0.3, Expo Router |
| 1 | 1.2 Install dependencies | ✅ Completed | Data, forms, validation, UI, secure storage, SQLite, connectivity |
| 1 | 1.3 Folder structure | ✅ Completed | Conventions in `docs/architecture/001-mobile-stack.md`; first module under `src/` |
| 1 | 1.4 Environment configuration | ✅ Completed | Validated `EXPO_PUBLIC_*`, `.env.example`, `eas.json` |
| 1 | 1.5 Design system | ✅ Completed | Official tokens implemented; Inter; Paper theme; reusable primitives |
| 1 | 1.6 Root providers | ✅ Completed | Query runtime, Paper, safe area, font loading, router shell |
| 2 | 2.1 Auth foundation | ✅ Completed | Error/envelope normalization, two Axios clients, single-flight refresh, SecureStore tokens, session store, ADR-002, 23 unit tests |

## Installed dependencies (Task 1.2)

| Package | Version | Purpose |
|---|---|---|
| `axios` | 1.21.1 | HTTP client with interceptor-based auth |
| `@tanstack/react-query` | 5.108.1 | Server state, caching, retries |
| `zustand` | 5.1.0 | Session/auth client state |
| `react-hook-form` | 7.92.0 | Form state |
| `@hookform/resolvers` | 7.0.7 | Zod resolver |
| `zod` | 4.6.7 | Runtime validation |
| `react-native-paper` | 5.15.5 | Material 3 components |
| `expo-secure-store` | 58.0.3 | Token storage (Keychain/Keystore) |
| `expo-sqlite` | 58.0.18 | Offline cache |
| `@react-native-community/netinfo` | 12.0.1 | Connectivity awareness |
| `expo-font` | 58.0.12 | Runtime font loading |
| `expo-splash-screen` | 58.0.5 | Keeps splash visible until fonts load |
| `@expo-google-fonts/inter` | 0.4.2 | Inter 400/500/600/700 assets |
| `react-dom` | 19.3.0 | Pinned to match `react`; resolves a transitive peer conflict from Expo Router's web dependencies |
| `jest` (dev) | 30.5.2 | Unit test runner (Task 2.1) |
| `jest-expo` (dev) | 58.0.15 | Expo-aware Jest preset |
| `@types/jest` (dev) | 30.0.0 | Test globals for TypeScript |

Deferred deliberately: `expo-location`, `react-native-maps`, `expo-notifications`, `expo-image-picker` — install when their feature work starts.

## Environment configuration (Task 1.4)

- `src/lib/env.ts` validates `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_APP_ENV` with Zod at startup and fails fast with an actionable message.
- Production builds are rejected unless the API base URL uses HTTPS.
- `.env.example` documents emulator, simulator, and physical-device URLs; `.env` holds local values and is git-ignored.
- `eas.json` defines `preview` (internal APK) and `production` (AAB) profiles. The API URL is not committed per profile; it must be supplied through EAS environment variables.

## Design system (Task 1.5)

Tokens follow the official Sondhan design guidelines exactly:

- `src/theme/colors.ts` — primary `#C62828`, primary dark/light/surface, neutrals, semantic colors. No color is hardcoded outside this file.
- `src/theme/spacing.ts` — 8-point scale (`xs` 4 → `huge` 48).
- `src/theme/typography.ts` — Inter scale (display 30/38 → label 12/18), tabular-number helper.
- `src/theme/radii.ts` — 8/12/16/20/full.
- `src/theme/shadows.ts` — subtle elevation presets only.
- `src/theme/components.ts` — button/input/card/badge/icon/screen dimensions.
- `src/theme/paper-theme.ts` — Material 3 theme mapped onto the tokens, with Inter applied per variant.
- `src/theme/fonts.ts` — Inter 400/500/600/700 loaded through `expo-font`.

Reusable primitives in `src/components/ui/`: `AppText`, `ScreenContainer`, `AppCard`, `PrimaryButton`, `SecondaryButton`, `AppInput`, `StatusBadge`, `LoadingState`, `EmptyState`, `ErrorState`.

Not yet implemented: official logo and branded app icons, dark theme (not required for MVP), icon library selection (Lucide vs Material Community Icons).

## Root providers (Task 1.6)

- `src/lib/query-client.ts` — shared QueryClient: 30 s stale time, 5 min GC, bounded retries (no retry on 4xx except 408/429), NetInfo online state, AppState focus state.
- `src/providers/app-providers.tsx` — SafeArea → QueryClient → Paper, with Inter loading and splash gating.
- `app/_layout.tsx` — root Stack and status bar.
- `app/index.tsx` — temporary foundation screen replacing the scaffold placeholder.

## Authentication foundation (Task 2.1)

Transport and session layer only — no auth screens yet.

| File | Responsibility |
|---|---|
| `src/api/errors.ts` | `ApiError` with `status`, `code`, `kind`, `details`; normalizes both backend error shapes; maps status → user-facing message |
| `src/api/envelope.ts` | `unwrapEnvelope` (`success.data` then `success.listData`, passthrough for non-enveloped bodies) and `parsePayload` (Zod validation → `kind: 'parse'`) |
| `src/api/public-client.ts` | Axios instance for `/api/auth/*` and refresh; error normalization only, no auth interceptor |
| `src/api/client.ts` | Authenticated client: Bearer injection, 401 refresh-and-retry (single attempt), error normalization |
| `src/api/auth-api.ts` | `login`, `register`, `verifyOtp`, `resendOtp`, `refresh`, `logout` against verified contracts |
| `src/api/schemas.ts` | Zod schemas for token/auth/OTP/profile wire shapes + `RegisterRequest` |
| `src/api/token-manager.ts` | Single-flight refresh, invalidation listeners, definitive-rejection vs offline policy |
| `src/api/user-api.ts` | `fetchCurrentUser` via `GET /api/user/me` |
| `src/lib/token-storage.ts` | SecureStore token pair + in-memory mirror (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`) |
| `src/stores/session-store.ts` | Zustand session: `initializing`/`authenticated`/`unauthenticated`, profile, bootstrap, sign-in, sign-out |
| `src/providers/session-bootstrap.tsx` | Runs session restoration once, after providers mount |

Key behaviours:

- Only 401 `EXPIRED`/`REVOKED` trigger a refresh; signature/malformed/invalid tokens surface immediately.
- Concurrent 401s share one refresh promise — parallel refreshes would revoke the whole token family.
- Sign-out clears SecureStore and the React Query cache before best-effort server revocation, so it works offline.
- Session bootstrap keeps stored tokens on network/timeout/5xx instead of logging the user out.
- Every auth endpoint returns tokens at `success.data`, except `verify-otp` (`success.data.token_response`). Contract verified in `AuthController`.

Tests: `src/api/__tests__/` covers envelope unwrapping, both error shapes, 401 reason extraction, auth response shapes, and single-flight/invalidation behaviour.

## Test results

| Command | Result |
|---|---|
| `npx tsc --noEmit` | ✅ Pass (exit 0) |
| `npx expo lint` | ✅ Pass (0 errors, 0 warnings) |
| `npm test -- --runInBand` | ✅ Pass — 4 suites, 23 tests |
| `npx expo-doctor` | ✅ 20/20 checks passed |
| `npx expo export --platform android` | ✅ Bundle succeeds |
| Env inlining check | ✅ `EXPO_PUBLIC_API_BASE_URL` value present in exported bundle |
| Dependency smoke route (all 11 libs imported, bundled, then removed) | ✅ Typecheck + Android bundle passed |
| Font asset bundling | ✅ Inter weights resolved by Metro and included in Android export |
| Android emulator smoke test | ✅ App rendered on `Small_Phone` (AVD); Inter, tokens, spacing, and providers verified |
| `npm audit` | ⚠️ 3 moderate runtime/build-tooling advisories in `minimatch` via `@expo/fingerprint`, plus 22 moderate test-tooling advisories; fixes require downgrading Expo or Jest, so not applied |

## Known issues / blockers

- **B4** No organization domain in the backend — organization experience deferred.
- **B5** No dedicated session-validation endpoint — bootstrap uses `GET /api/user/me` and treats a 401 as a dead session.
- **B6** Profile image only via Documents API; `imageUrl` never exposed.
- **B7** Search responses contain exact coordinates — UI must never render exact donor pins.
- **Brand assets missing**: no official Sondhan logo or branded icon files exist in this project; the app currently uses the Expo scaffold icon and text-only branding. Per the design guidelines, no replacement logo will be invented. Official assets are required before release.
- **iOS verification pending**: this workstation is Linux, so iOS rendering must be checked on a Mac before release.
- **Emulator environment**: the headless AVD occasionally shows a System UI ANR while booting; dismissing it lets the app load normally.
- `TokenResponse` serializes access-token TTL as `otp_expires_in_seconds` (backend naming bug).
- Login phone identifiers must be E.164; registration without `+` yields un-loginable accounts — mobile normalizes to E.164 using the selected country code (default `+880…`).
- Backend working tree has a pre-existing `pom.xml` modification (user work, untouched).

Resolved since discovery: B1 (`GET /api/user/me`), B2 (`GET /api/donors/{donorId}`), B3 (blood-request list/detail).

## Architectural decisions

- Expo SDK 58, React Native 0.88.1, React 19.3.0, TypeScript 6.0.3, Expo Router.
- Feature-based structure from PRD §5.
- Server state in TanStack Query; auth/session in Zustand; SQLite only for offline cache.
- Two Axios clients: `publicClient` for `/api/auth/*` and refresh (no interceptor loop), `apiClient` for authenticated endpoints with single-flight refresh; both normalize the dual error envelopes.
- Tokens in SecureStore only.
- Design tokens and Inter typography per the official mobile design guidelines; light theme only for MVP.
- Chat in MVP: REST first, WebSocket realtime later.
- Push: Android first; iOS deferred.
- App identity: `com.sondhan.mobile`, scheme `sondhan`.

ADRs: `docs/architecture/001-mobile-stack.md` and `docs/architecture/002-authentication.md` (accepted). 003 offline storage and 004 API integration are still to be written.

## Next recommended task

Phase 2.2 — login and OTP screens: route groups with auth redirects, React Hook Form + Zod validation, phone/email normalization, OTP entry and resend, and error/loading states built from the existing UI primitives.
