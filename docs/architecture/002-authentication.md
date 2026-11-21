# ADR 002 — Authentication and session handling

Status: Accepted
Date: 2026-11-20

## Context

The backend issues a JWT access/refresh pair. Access tokens live 20 minutes and
are validated against a Redis whitelist on every request. Refresh tokens live
7 days and rotate on use: a reused refresh token revokes every token for that
user. Mobile must therefore never refresh in parallel, must store tokens
outside JavaScript persistence, and must treat only specific 401 reasons as
recoverable.

Other constraints:

- `POST /api/auth/**` bypasses the JWT filter, so login/refresh/logout work
  with an expired access token.
- Error bodies come in two shapes (standard `ApiErrorResponse` and legacy
  `RestApiResponse`), and the HTTP status is authoritative.
- There is no dedicated "validate session" endpoint; `GET /api/user/me` is the
  only read that proves the session and returns the caller's profile.

## Decision

### Token storage

- Access and refresh tokens are stored with `expo-secure-store` using separate
  keys and `WHEN_UNLOCKED_THIS_DEVICE_ONLY` (no migration to restored devices).
- An in-memory mirror is kept so the Axios request interceptor can attach the
  access token synchronously.
- Tokens are never written to Zustand persistence, SQLite, logs, or query keys.
- `save()` updates memory first, persists both keys, and rolls memory back if
  persistence fails. `clear()` never throws.

### Two HTTP clients

| Client | Used for | Interceptors |
|---|---|---|
| `publicClient` | `/api/auth/*`, token refresh | Error normalization only |
| `apiClient` | Every authenticated endpoint | Bearer header, 401 refresh, error normalization |

Keeping refresh on an interceptor-free client guarantees no refresh loop.

### 401 policy

| 401 `error` code | Action |
|---|---|
| `EXPIRED`, `REVOKED` | Single-flight refresh, persist the rotated pair, retry the original request once |
| `SIGNATURE_INVALID`, `MALFORMED`, `INVALID_TOKEN`, `Unauthorized`, missing code | No refresh; surface `ApiError` to the caller |
| Refresh itself returns 400/401/403 | Clear tokens, notify the session layer, sign out |
| Refresh fails with network/timeout/5xx | Keep tokens and session; surface the error |

A per-request `_retry` flag prevents loops. The single-flight promise is shared
by all concurrent 401s, which is mandatory because refresh rotation revokes the
whole token family on reuse.

### Session bootstrap

1. Hydrate tokens from SecureStore. If either token is missing, clear both and
   mark the session unauthenticated.
2. Call `GET /api/user/me` through `apiClient` (expired access tokens refresh
   transparently).
3. Success → `authenticated` with the profile.
4. 401 → clear tokens and mark `unauthenticated`.
5. Network/timeout/5xx → keep the stored session as `authenticated` with a null
   profile; individual requests surface connectivity problems. A missing
   network must not silently log the user out.

### Session store

- Zustand holds `status` (`initializing` | `authenticated` | `unauthenticated`)
  and the current profile only. Nothing is persisted.
- Sign-in writes tokens first, then sets status, then fetches the profile in the
  background.
- Sign-out clears tokens and the React Query cache **before** the best-effort
  server revocation, so the device is signed out even offline.
- A centralized invalidation event clears tokens, the query cache, and the
  session when refresh is definitively rejected.

### Endpoint shapes (verified in `AuthController`)

- `POST /api/auth/login` → `TokenResponse` at `success.data`.
- `POST /api/auth/refresh` → `TokenResponse` at `success.data`; body key is
  camelCase `refreshToken`.
- `POST /api/auth/verify-otp` → `AuthResponse` at `success.data`; tokens at
  `success.data.token_response`.
- `POST /api/auth/logout` → plain `{ "message": … }`, not enveloped.

### Error normalization

`ApiError` exposes `status`, `code`, `kind` (`http` | `network` | `timeout` |
`parse` | `unknown`), and field `details`. It understands both backend error
shapes; screens never inspect Axios objects.

## Consequences

- Concurrent refreshes cannot revoke a legitimate session.
- A stolen refresh token cannot be replayed without revoking the family.
- Startup needs one network round-trip to validate a stored session; offline
  startup keeps the session and shows stale-safe UI.
- Push-token unregistration is not part of this decision and must be added to
  the sign-out sequence when push support ships.
- Route protection (redirecting unauthenticated users) is a separate UI task.
