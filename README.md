# Invoice Management System

Mobile invoicing app with a FastAPI backend and Supabase PostgreSQL. Built with Clean Architecture on both sides.

**Stack:** Expo SDK 54 (React Native + TypeScript) · FastAPI (Python) · Supabase PostgreSQL

---

## Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.12
- **Supabase project** (free tier at [supabase.com](https://supabase.com))
- **Expo Go** app on your phone (iOS/Android) or an emulator

---

## Step-by-Step Setup

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd movil_inventario

# Backend
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration file at `docs/db/migration.sql`
3. Copy your project URL, anon key, and service role key from **Settings → API**

### 3. Configure environment variables

**`backend/.env`**
```env
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...
JWT_SECRET=<your-jwt-secret>
```

**`frontend/.env`**
```env
EXPO_PUBLIC_API_URL=http://<your-ip>:8000/api/v1
EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJh...
```

> `EXPO_PUBLIC_API_URL` — use your machine's local IP so the phone can reach the backend (e.g., `http://192.168.1.50:8000/api/v1`). Find it with `ipconfig` (Windows) or `ifconfig` (Mac/Linux).

### 4. Run the backend

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0
```

The API will be available at `http://<your-ip>:8000`.
Health check: `GET /api/health`

### 5. Run the mobile app

```bash
cd frontend
npx expo start
```

Scan the QR code with Expo Go (phone) or press `a` for Android emulator / `i` for iOS simulator.

### 6. Create your first user

Open the app → tap **Create Account** → enter email + password. The first registered user gets the `user` role. To make yourself admin, run this in the Supabase SQL Editor:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
```

---

## Architecture

```
movil_inventario/
├── backend/
│   ├── main.py                       # FastAPI app entry point
│   ├── config.py                     # Settings from .env
│   ├── domain/                       # Entities, value objects, repository ABCs
│   ├── application/use_cases/        # Business logic (auth, clients, products, invoices, dashboard)
│   ├── infrastructure/supabase/      # Supabase SDK adapters
│   └── interfaces/
│       ├── routers/                  # API endpoints (auth, clients, products, invoices, dashboard)
│       ├── dependencies/             # FastAPI Depends (auth guards, DB session)
│       └── schemas/                  # Pydantic response models
│
├── frontend/
│   ├── App.tsx                       # Root component + providers
│   └── src/
│       ├── theme/                    # Colors, typography, spacing design tokens
│       ├── domain/                   # Entities, repository interfaces
│       ├── application/use-cases/    # Business logic per feature
│       ├── infrastructure/           # API client, Supabase auth, repository implementations
│       └── interface/
│           ├── navigation/           # Stack navigator + routing
│           ├── screens/              # auth/, clients/, products/, invoices/, dashboard/
│           ├── components/           # Reusable UI (Button, Input, Card, Charts)
│           └── hooks/                # useAuth (Context), useDashboard
│
└── docs/                             # Architecture docs, API contracts, DB schema
```

Both apps follow **Clean Architecture** with the dependency rule: inner layers never import from outer layers.

```
Interface → Application → Domain ← Infrastructure
```

---

## API Routes

Base URL: `http://<host>:8000/api/v1`

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| `POST` | `/auth/register` | No | — | Create account |
| `POST` | `/auth/login` | No | — | Sign in |
| `GET` | `/auth/me` | Yes | — | Get current user |
| `GET` | `/clients` | Yes | — | List my clients |
| `POST` | `/clients` | Yes | — | Create client |
| `PUT` | `/clients/{id}` | Yes | — | Update client |
| `GET` | `/products` | Yes | — | List products |
| `POST` | `/products` | Yes | admin | Create product |
| `PUT` | `/products/{id}` | Yes | admin | Update product |
| `GET` | `/invoices` | Yes | — | List my invoices |
| `POST` | `/invoices` | Yes | — | Create invoice |
| `GET` | `/invoices/{id}` | Yes | — | Invoice detail |
| `GET` | `/dashboard/summary` | Yes | — | Revenue, invoices, clients, products |
| `GET` | `/dashboard/top-products` | Yes | — | Best-selling products |
| `GET` | `/dashboard/revenue-over-time` | Yes | — | Revenue chart data |

---

## Database

Five tables scoped by `user_id` with Row-Level Security:

- **profiles** — user metadata + role (admin/user), linked 1:1 to `auth.users`
- **clients** — customer records per user
- **products** — product catalog (admins create, all read)
- **invoices** — sales invoices (pending/paid/cancelled)
- **invoice_items** — line items within invoices

Full schema and RLS policies at `docs/db/migration.sql`.
