# ADR 001 — Mobile stack and project structure

Status: Accepted
Date: 2026-11-19

## Context

The Sondhan mobile app is a new React Native client for the existing Spring Boot
backend. It must ship on Android and iOS, stay thin over the backend's business
rules, and remain maintainable as features (auth, donor discovery, requests,
donations, notifications, chat) are added incrementally.

## Decision

### Stack

| Concern | Choice |
|---|---|
| Runtime | Expo SDK 58, React Native 0.88.1, React 19.3.0, Node 22 |
| Language | TypeScript 6.0.3, `strict: true` |
| Navigation | Expo Router (file-based, typed routes) |
| Server state | TanStack Query 5 |
| Client state | Zustand 5 |
| HTTP | Axios with interceptors |
| UI | React Native Paper 5 (Material 3) |
| Forms | React Hook Form + Zod |
| Secure storage | `expo-secure-store` |
| Offline cache | `expo-sqlite` |
| Connectivity | `@react-native-community/netinfo` |

### Project structure

```
app/                     Expo Router routes only
src/
  api/                   Transport layer: Axios instance, interceptors,
                         response-envelope parsing, error normalization
  components/            Cross-feature presentational components
  features/<domain>/     Feature module: API calls, query/mutation hooks,
                         Zod schemas, feature-specific components
  hooks/                 Cross-feature hooks
  lib/                   Framework-agnostic modules (env, query client, storage)
  providers/             React providers (Query, Paper, safe area)
  stores/                Zustand stores (session, preferences)
  theme/                 Design tokens and React Native Paper theme
  types/                 Domain types mirroring backend DTOs
```

Rules:

1. Route files in `app/` are thin. They compose feature modules; they do not
   call Axios directly or contain business rules.
2. A feature module owns its endpoints, schemas, and hooks. Features never
   import another feature's internals; shared code moves to `components/`,
   `hooks/`, or `lib/`.
3. `src/api/` owns cross-cutting transport concerns only: base URL, auth
   header, single-flight token refresh, and response-envelope normalization.
4. Types in `src/types/` mirror backend DTO names and shapes exactly. Any
   deviation is documented next to the type.
5. No secrets or environment-specific URLs in source. Runtime configuration
   comes from `EXPO_PUBLIC_*` variables validated in `src/lib/env.ts`.
6. Access tokens live only in SecureStore; they never enter query caches,
   Zustand persistence, or logs.

## Consequences

- One obvious home for every file, so features can be added without growing a
  shared "utils" dumping ground.
- The transport layer is the only place that knows about the backend's
  inconsistent success/error envelopes.
- Expo Router routes stay replaceable as navigation evolves.
- Adding a feature requires creating a directory under `src/features/`; empty
  directories are not pre-created.
