# Trips Module (Step 10)

## Workflow
`DRAFT` → `DISPATCHED` → `COMPLETED`  
or `DRAFT` / `DISPATCHED` → `CANCELLED`

## API (`/api/trips`)
| Method | Path | Who |
|--------|------|-----|
| GET | `/` | Admin, Fleet Manager, Driver (own) |
| GET | `/:id` | Admin, Fleet Manager, Driver (own) |
| POST | `/` | Admin, Fleet Manager |
| PUT/PATCH | `/:id` | Admin, Fleet Manager (draft only) |
| POST | `/:id/dispatch` | Admin, Fleet Manager |
| POST | `/:id/complete` | Admin, Fleet Manager, assigned Driver |
| POST | `/:id/cancel` | Admin, Fleet Manager |
| DELETE | `/:id` | Admin, Fleet Manager (draft only) |

## Dispatch validations
- Vehicle Available
- Driver Available
- License valid (not expired)
- Vehicle not Retired / not In Shop
- Cargo ≤ capacity
- No other DRAFT/DISPATCHED trip for same vehicle
- No other DRAFT/DISPATCHED trip for same driver

## Automatic status updates
| Action | Vehicle | Driver |
|--------|---------|--------|
| Dispatch | ON_TRIP | ON_TRIP |
| Complete | AVAILABLE (+ odometer += actualDistance) | AVAILABLE |
| Cancel (if dispatched) | AVAILABLE | AVAILABLE |

Notifications created on dispatch and completion.
