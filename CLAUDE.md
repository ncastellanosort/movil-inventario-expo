# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Invoice management system — monorepo with an Expo (React Native) mobile client and a FastAPI (Python) backend, backed by Supabase PostgreSQL with Row-Level Security.

```
movil_inventario/
├── frontend/   → Expo SDK 54, React 19.1, React Navigation v7, TypeScript
├── backend/    → FastAPI + Pydantic v2, Supabase SDK, Python 3.14
└── docs/       → Architecture, API contracts, DB schema, auth flow
```

## Commands

### Backend (from `backend/`)
```bash
# Start dev server
uvicorn main:app --reload

# Install dependencies
pip install -r requirements.txt
```

### Frontend (from `frontend/`)
```bash
npm start           # expo start
npx expo start --android
npx expo start --ios
npm install         # install dependencies
```

## Architecture: Clean Architecture (both apps)

Both frontend and backend follow the same four-layer pattern with the same dependency rule: inner layers never import from outer layers.

```
Interface      — UI screens / HTTP routers, middleware, DI wiring
Application    — use cases, DTOs, service orchestration
Domain         — entities, value objects, repository abstract classes/interfaces
Infrastructure — DB adapters, Supabase SDK, HTTP client, external services
```

**Backend layers** map to directories: `interfaces/` → `application/` → `domain/` → `infrastructure/`

**Frontend layers** map to: `interface/` → `application/` → `domain/` → `infrastructure/`

Dependency injection in backend uses FastAPI's `Depends()`. In frontend, DI uses React Context (`AppContext.tsx`).

## Database & Auth

- **Supabase PostgreSQL** with RLS policies on all tables. Every data row is scoped to `user_id`.
- **Auth**: Supabase Auth (email/password) issues JWTs. Backend validates JWTs via `supabase.auth.get_user(token)`. Application roles (`admin`/`user`) come from `public.profiles.role`, not the JWT claim.
- **Tables**: `profiles`, `clients`, `products`, `invoices`, `invoice_items` — see `docs/db/migration.sql` for the full DDL including RLS policies and stored procedures.
- **Admin-only endpoints**: `POST /products`, `GET /dashboard/*` — enforced via `Depends(require_role("admin"))`.

## Role-Based Access

| Role  | Permissions |
|-------|------------|
| admin | Full CRUD on all resources, dashboard access |
| user  | CRUD on own clients, products, invoices |

## Key Backend Files

- `backend/config.py` — Settings from `.env` (Supabase URL, keys, JWT secret)
- `backend/main.py` — FastAPI app factory, CORS middleware, router registration
- `backend/infrastructure/supabase/client.py` — Singleton Supabase SDK client using service_role key
- `backend/interfaces/dependencies/auth.py` — `get_current_user` (JWT validation) and `require_role` guard
- `backend/interfaces/routers/` — API routers (auth, clients, products, invoices, dashboard)

## Key Frontend Files

- `frontend/App.tsx` — Entry point wrapping app in `AppProvider` and `AppNavigator`
- `frontend/src/interface/hooks/AppContext.tsx` — React Context DI container; instantiates all repositories
- `frontend/src/infrastructure/api/api-client.ts` — Axios instance with JWT interceptor (reads token from SecureStore)
- `frontend/src/infrastructure/auth/supabase-auth.ts` — Supabase JS client with SecureStore-backed auth storage
- `frontend/src/interface/navigation/AppNavigator.tsx` — Root navigator with auth/main split

## API Routes

Base: `http://<host>:8000/api/v1`

| Method | Path | Auth | Role |
|--------|------|------|------|
| POST | `/auth/register` | No | — |
| POST | `/auth/login` | No | — |
| GET/POST | `/clients` | Yes | any |
| GET/POST | `/products` | Yes | POST=admin |
| GET/POST | `/invoices` | Yes | any |
| GET | `/invoices/{id}` | Yes | any |
| GET | `/dashboard/summary` | Yes | admin |
| GET | `/dashboard/top-products` | Yes | admin |
| GET | `/dashboard/revenue-over-time` | Yes | admin |

Full API contracts are documented in `docs/api-contracts.md` and `docs/dashboard-contracts.md`.

## Tech Stack Details

- **TypeScript**: strict mode, path alias `@/*` → `src/*`, extends `expo/tsconfig.base`
- **Backend Python**: sync FastAPI (not async — the codebase uses sync handlers with `def`, not `async def`). The architecture docs reference async SQLAlchemy but the current implementation is sync.
- **State management**: React Context (no Redux or other state library)
- **Storage (mobile)**: Expo SecureStore for JWT tokens
