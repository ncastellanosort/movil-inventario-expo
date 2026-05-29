# Auth Flow

## Overview

Authentication is delegated to **Supabase Auth**. The backend validates JWTs issued by Supabase on every request and extracts user identity + role.

---

## Registration Flow

```
1. User submits email + password + name in mobile app
2. App calls POST /auth/register
3. Backend calls supabase.auth.sign_up(email, password)
4. Supabase creates auth user and returns session (JWT)
5. Backend inserts row into public.profiles (user_id = auth.uid(), role = "user")
6. Backend returns JWT + profile to the app
7. App persists token in SecureStore (Expo)
```

---

## Login Flow

```
1. User submits email + password
2. App calls POST /auth/login
3. Backend calls supabase.auth.sign_in_with_password(email, password)
4. Supabase validates credentials and returns session (JWT)
5. Backend fetches profile from public.profiles WHERE user_id = auth.uid()
6. Backend returns JWT + profile to the app
```

---

## Authenticated Request Flow

```
1. App attaches header: Authorization: Bearer <jwt>
2. FastAPI middleware intercepts request
3. Middleware extracts token from header
4. Middleware calls supabase.auth.get_user(jwt) to validate
5. If invalid/expired → 401
6. If valid:
   - Extract user_id = auth_user.id
   - Query profiles for role
   - Inject user_context into request.state:
     {
       "user_id": "uuid",
       "role": "admin" | "user",
       "profile_id": "uuid"
     }
7. Route handler receives user_context via dependency injection
```

---

## JWT Structure (Supabase-issued)

```json
{
  "sub": "uuid-of-auth-user",
  "email": "user@example.com",
  "aud": "authenticated",
  "exp": 1685145600,
  "iat": 1685059200,
  "iss": "supabase",
  "role": "authenticated"
}
```

Note: The JWT `role` claim is a Supabase PG role (`authenticated`), NOT the application role. Application roles (`admin` / `user`) come from `public.profiles.role`.

---

## Middleware Design

```python
# FastAPI middleware (pseudocode)

async def auth_middleware(request: Request, call_next):
    # Skip public routes
    if request.url.path in ["/api/v1/auth/register", "/api/v1/auth/login"]:
        return await call_next(request)

    token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(401, "Missing auth token")

    try:
        auth_user = await supabase.auth.get_user(token)
    except Exception:
        raise HTTPException(401, "Invalid or expired token")

    profile = await db.fetch_one(
        "SELECT id, role, name FROM profiles WHERE user_id = :uid",
        {"uid": auth_user.user.id}
    )

    request.state.user = {
        "user_id": auth_user.user.id,
        "profile_id": profile["id"],
        "role": profile["role"],
        "name": profile["name"],
    }

    return await call_next(request)
```

---

## Role Guard (Dependency)

```python
def require_role(role: str):
    """Dependency that checks request.state.user.role"""
    async def guard(request: Request):
        user = request.state.user
        if user["role"] != role:
            raise HTTPException(403, f"Requires {role} role")
        return user
    return guard

# Usage in route:
@router.post("/products", dependencies=[Depends(require_role("admin"))])
```

---

## Token Persistence (Mobile)

- Expo SecureStore stores the JWT
- On app launch, check SecureStore for existing token
- Validate token by calling `GET /auth/me` (optional health-check endpoint)
- If expired, redirect to login screen
- Axios/Fetch interceptor attaches `Authorization` header to all requests

---

## Environment Variables (Backend)

See `.env` template in `/backend/.env`:

```
SUPABASE_URL=https://<project-id>.supabase.co
SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...
SUPABASE_JWT_SECRET=<jwt-secret-from-supabase-dashboard>
```

The `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS — used for `sign_up` (registration) and admin operations where the user's own token would be insufficient.
