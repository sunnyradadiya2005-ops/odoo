# Authentication (Step 6)

## Endpoints

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/register` | Public if no users; else Admin |
| POST | `/api/auth/login` | Public |
| POST | `/api/login` | Public (alias) |
| POST | `/api/auth/refresh` | Public (refresh token body) |
| POST | `/api/auth/logout` | Public (revokes refresh token) |
| GET | `/api/auth/me` | JWT |
| PATCH | `/api/auth/change-password` | JWT |

## Token model
- Access JWT (short-lived)
- Refresh JWT stored hashed in `refresh_tokens` (rotated on refresh)

## RBAC middleware
- `protect` — requires Bearer access token
- `authorize(...roles)` — role gate (Admin bypass)
- `requirePermission(...resources)` — permission map gate

## Frontend
- `AuthContext` + localStorage session
- Axios interceptor auto-refresh on 401
- `ProtectedRoute` / `PublicOnlyRoute`
- Login page with RHF + Yup
