# Phase 0 — Repository & Backend Discovery Report

Status: **Complete** (awaiting decisions on §7)
Date: 2026-11-19
Mobile repo: `/data/pet-projects/sondhan/app` (empty, not a git repo)
Backend repo: `/data/pet-projects/sondhan/service/Blood-Donor-Finder`

---

## 1. Repository state

### Mobile app

- `/data/pet-projects/sondhan/app` is **empty**. No `package.json`, no Expo config, no git repository.
- Nothing to preserve or migrate. Greenfield Phase 1.

### Backend

- Spring Boot `3.4.4`, Java 17, Maven wrapper present.
- Working tree has **one pre-existing modification**: `pom.xml` (`M document`). It will be treated as user work and not touched.
- Four stray files in the repo root (`[Help`, `how --summary HEAD`, `tatus`, `combine.sh`) look like artifacts of an earlier mis-quoted shell command. Left untouched.
- `target/` exists (previously built). Not running: `http://localhost:8088/sondhan/actuator/health` returned `000`.

### Local toolchain

| Tool | Version / state |
|---|---|
| Node | `v20.19.6` (system `/usr/bin/node`) |
| npm | `10.8.2` |
| Java | OpenJDK 17.0.17 (Corretto) |
| Docker | `28.5.1`, Compose `v2.34.0` |
| Android SDK | `/data/android/sdk` + `~/Android/Sdk` |
| Emulator | `/data/android/sdk/emulator/emulator` |
| AVD | `Small_Phone` |
| Host resources | 23 GiB RAM (17 GiB available), 4 vCPU, 225 GB free |
| nvm | **not installed** (system Node only) |

The backend dev stack (`Docker/docker-compose.yml`) provides Postgres, Kafka, Elasticsearch, a 6-node Redis cluster, MinIO and optionally the app image. It is feasible on this machine.

---

## 2. Backend architecture as it actually is

- **Context path `/sondhan`, port 8088.** All URLs below are relative to `http://<host>:8088/sondhan`.
- **Stateless JWT** with RSA signatures (RS256) and a Redis **whitelist** per token `jti`. Access tokens are re-validated against Redis on every request, so revocation is immediate.
- Refresh tokens rotate. Reuse of a rotated refresh token revokes **all** tokens for that user.
- `LocalDateTime` fields are serialized as `yyyy-MM-dd'T'HH:mm:ss` (no offset). Cursor fields are epoch-millis.
- Global Jackson `NON_NULL`, so absent fields are omitted, not `null`.
- Public routes: `/api/auth/**`, `/api/public/**`, `POST /api/search/donors`, `POST /api/search/donors/nearby`, `/ws/**`, health. Everything else requires a bearer token.
- Roles in the database: `ROLE_DONOR`, `ROLE_ORG_ADMIN`, `ROLE_SYSTEM_ADMIN`. Registration always assigns `ROLE_DONOR`; `ORG_ADMIN`/`SYSTEM_ADMIN` are operational roles, not self-service.
- No organization domain model exists (no organization entity, membership, or org profile API).

### Authentication flow (verified)

1. **Register** `POST /api/auth/register` → creates an unverified user, returns `user_id` + OTP TTL. Role not yet assigned.
2. **Verify** `POST /api/auth/verify-otp` with `purpose: "REGISTER"` → marks verified, assigns `ROLE_DONOR`, returns access + refresh tokens.
3. **Login** `POST /api/auth/login` with `identifier` (email or E.164 phone) + password → tokens directly. No OTP step in the login path.
4. **Refresh** `POST /api/auth/refresh` `{ "refreshToken": "…" }` → new pair, old refresh consumed.
5. **Logout** `POST /api/auth/logout` (bearer access + `{ "refreshToken": "…" }`) → both revoked.

Dev profile accepts OTP `123456` after an OTP is issued.

### API surface (full detail in `docs/api/backend-integration-inventory.md`)

Auth (6), current user (3, write-only), donor search (4), blood requests (3), donations (5), notifications (4), push tokens (2), chat (5), documents (5), admin (5).

---

## 3. Mobile-relevant findings

1. **Envelope is consistent but with two shapes.** Success = `RestApiResponse.success.{data|listData}`; errors are either `ApiErrorResponse` (numeric `status`) or the legacy `RestApiResponse` error form (enum-name `status`). The Axios normalizer must accept both.
2. **Token nesting differs by endpoint.** Login/verify nest tokens under `success.data.token_response`; refresh returns the token object as `success.data` directly.
3. **`otp_expires_in_seconds` is the access-token TTL** on `TokenResponse` (backend naming bug). Mobile will read that key.
4. **Phone identifiers must be E.164 on login** (`^\+[1-9]\d{7,14}$`). Registration accepts `+?digits`, but an account registered without `+` becomes un-loginable. Mobile must normalize to `+880…` at registration and login.
5. **Search is public** and returns **exact** donor coordinates plus `name`, `bloodGroup`, `isAvailable`, `isVerified`, `city/district`. The PRD requires not exposing exact coordinates. Mobile will show approximate area + distance only; a backend rounding change is a separate decision.
6. **No read endpoints for the current user, donor detail, or blood requests** — see gaps below.
7. **Chat is the only coordination channel** after a donor accepts a request. Requests have no contact details by design.
8. **Push** is direct FCM from the backend (`firebase-admin`), not Expo Push. This matters for iOS tokens (see open question Q5).

---

## 4. Backend capability status (updated after backend commits `7dc4d30` / `44c31d3`)

| ID | Capability | Status |
|---|---|---|
| B1 | `GET /api/user/me` | ✅ Implemented |
| B2 | `GET /api/donors/{id}` | ✅ Implemented |
| B3 | `GET /api/blood-request` + `/{id}` | ✅ Implemented |
| B4 | Organization model/APIs | ❌ Not available — org UI deferred |
| B5 | Session validation | ✅ Use `GET /api/user/me` |
| B6 | Profile image setting | ⚠️ `imageUrl` exposed, no setter; use Documents API |
| B7 | Exact coordinates in public search | ⚠️ Still returned; mobile shows area only |

No mobile contract needs to be invented for the MVP.

---

## 5. Proposed mobile stack (pending approval)

### Expo SDK choice

Installed Node is 20.19.6. Expo SDK compatibility (from npm, 2026-11-19):

| SDK | React Native | Node engine requirement | Works on this machine |
|---|---|---|---|
| 54 | 0.81.5 | `>= 20.19.4` | yes |
| 55 | 0.83.10 | `>= 20.19.4` | yes |
| 56 | 0.85.3 | `^20.19.4 \|\| ^22.13 \|\| ^24.3` | yes |
| 57 | 0.86.3 | `^20.19.4 \|\| ^22.13 \|\| ^24.3` | yes |
| 58 (latest) | 0.88.1 | `^22.13 \|\| ^24.3 \|\| >=26` | **no** (needs Node 22+) |

**Recommendation adopted: Expo SDK 58 / RN 0.88 / React 19.2, with Node 22.**
Node was upgraded via nvm to `v22.23.5` (Node 22 LTS line) and made the default for non-interactive shells through `~/.npm-global/bin` symlinks. SDK 58 requires Node ≥ 22.13, so this is now satisfied.

### Dependencies (all Expo-compatible, versions pinned by `npx expo install`)

Runtime:
`expo`, `expo-router`, `react`, `react-native`, `react-native-safe-area-context`, `react-native-screens`, `expo-linking`, `expo-constants`, `expo-status-bar`, `expo-splash-screen`, `expo-font`, `@expo/vector-icons`
State/data: `@tanstack/react-query`, `zustand`, `axios`
UI: `react-native-paper`
Forms: `react-hook-form`, `@hookform/resolvers`, `zod`
Storage: `expo-secure-store`, `expo-sqlite`
Device: `expo-location`, `react-native-maps`, `expo-notifications`, `expo-device`, `expo-image-picker`, `expo-image`, `@react-native-community/netinfo`

Dev: `typescript`, `eslint`, `eslint-config-expo`, `prettier`, `eslint-config-prettier`, `jest-expo`, `jest`, `@testing-library/react-native`, `@types/jest`, `react-test-renderer`

Deliberately excluded for now: Redux, Moment, lodash, separate HTTP clients, Storybook, i18n libraries (single locale), background location.
`@react-native-firebase/messaging` is **conditional** on the iOS push decision (Q5).

### Structure

Follows PRD §5 exactly (`app/` routes, `src/core`, `src/features`, `src/components`, `src/theme`, `docs`). Feature folders are created only when the feature starts; no empty scaffolding.

---

## 6. Risks

| Risk | Mitigation |
|---|---|
| Missing profile/detail/request APIs (B1–B3) | Decide now; either additive backend endpoints or reduced MVP scope |
| iOS push via raw FCM | Decide token strategy before Phase 7 |
| Exact coordinates in public search | UI shows approximate location; coordinate rounding needs backend decision |
| Refresh-token reuse revokes all sessions | Strict single-flight refresh queue in the Axios layer |
| Mixed snake_case/camelCase DTO keys | Hand-written typed DTOs mirroring the inventory; no global case conversion |
| `LocalDateTime` without offset | Treat as backend-local wall time; never construct `Date` assuming UTC |
| Backend stack is heavy (Kafka/ES/Redis cluster/MinIO) | Bring up infra-only compose for smoke tests; document memory needs |

---

## 7. Decisions (confirmed 2026-11-19)

| # | Decision |
|---|---|
| 1 | Missing APIs are implemented in the backend — no mobile-side contract invention. |
| 2 | Organization experience is **deferred** until the backend has an org model. |
| 3 | Chat is in the MVP: REST first, WebSocket realtime included. |
| 4 | Expo **SDK 58** with **Node 22** (upgraded to `v22.23.5`). |
| 5 | Push: **Android first** via `expo-notifications`; iOS push deferred. |
| 6 | App identity: package/bundle `com.sondhan.mobile`, URL scheme `sondhan`. |
| 7 | Local Docker backend stack will be used for development and smoke tests. |

---

## 8. Next task

Phase 1.1 — initialize the Expo application (after §7 decisions).
