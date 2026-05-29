# System Architecture — Invoice Management System

## Overview

Monorepo with two independently deployable applications:

```
movil_inventario/
├── frontend/   → Expo (React Native + TypeScript) — mobile client
├── backend/    → FastAPI (Python) — REST API server
└── docs/       → Architecture & design documentation
```

**Technology stack:**
- **Mobile:** Expo SDK, React Navigation, TypeScript
- **Backend:** FastAPI, Pydantic v2, SQLAlchemy (async), Alembic
- **Database:** Supabase (PostgreSQL) — managed, with built-in Auth
- **Auth:** Supabase Auth (email/password) → JWT → validated in FastAPI

---

## Architecture Pattern: Clean Architecture (both apps)

```
┌─────────────────────────────────────────────────┐
│                  INTERFACE                       │
│  (UI / controllers, HTTP, routing, DI)          │
├─────────────────────────────────────────────────┤
│                APPLICATION                       │
│  (use cases, DTOs, service orchestration)       │
├─────────────────────────────────────────────────┤
│                  DOMAIN                          │
│  (entities, value objects, repository ABCs)     │
├─────────────────────────────────────────────────┤
│              INFRASTRUCTURE                      │
│  (DB drivers, Supabase SDK, external adapters)  │
└─────────────────────────────────────────────────┘
```

**Dependency rule:** Inner layers never depend on outer layers. Domain has zero imports from application/infrastructure/interface.

---

## Data Flow

```
User Action (UI)
  → Interface (screen/controller calls application service)
    → Application (use case, maps domain entities to DTOs)
      → Domain (entity + repository interface)
        → Infrastructure (Supabase/SQLAlchemy adapter)
          → Supabase PostgreSQL
```

Response flows back in reverse: DB → Infrastructure → Domain → Application → Interface → UI.

---

## Auth Flow

```
Mobile App                     FastAPI                    Supabase
    │                             │                          │
    │  POST /auth/register        │                          │
    │  (email, password, name)   │                          │
    │ ──────────────────────────→ │                          │
    │                             │  supabase.auth.sign_up() │
    │                             │ ─────────────────────────→
    │                             │  ←── user + session      │
    │  ←── 201 { access_token }   │                          │
    │                             │                          │
    │  All subsequent requests    │                          │
    │  Authorization: Bearer jwt  │                          │
    │ ──────────────────────────→ │                          │
    │                             │  Validate JWT (HS256)    │
    │                             │  Extract sub, role        │
    │                             │  Inject user context      │
    │  ←── 200 { data }           │                          │
```

- Supabase issues signed JWTs using the project's JWT secret
- FastAPI validates the JWT on every request (via `python-jose` or `supabase` SDK)
- Role (`admin` / `user`) is stored in the `profiles` table and injected into request state

---

## Role-Based Access Control

| Role   | Permissions                                      |
|--------|--------------------------------------------------|
| admin  | Full CRUD on all resources, dashboard access     |
| user   | CRUD on own clients, products, invoices          |

Admin-only endpoints: `POST /products`, `GET /dashboard/*`

---

## Key Design Decisions

1. **Async backend** — FastAPI + async SQLAlchemy to maximize throughput
2. **Supabase SDK in backend** — validates JWTs without custom JWT code; also provides typed DB client
3. **Pydantic models** — separate request/response schemas per operation (no reuse)
4. **UUIDs for public IDs** — all primary keys are `uuid`, never exposed as auto-increment integers
5. **Soft delete** not implemented in v1 — hard deletes cascade (invoice_items → invoices → clients)
