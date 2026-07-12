# Vehicles Module (Step 8)

## API (`/api/vehicles`) — Admin, Fleet Manager

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List (search, status, type, sort, pagination) |
| GET | `/options` | Lightweight options for selects |
| GET | `/:id` | Detail + recent trips/maintenance |
| POST | `/` | Create |
| PUT/PATCH | `/:id` | Update |
| DELETE | `/:id` | Delete (or retire if trip history) |

## Business rules
- Registration number unique (normalized uppercase)
- Retired → Available blocked
- On Trip → Available blocked while DISPATCHED trip exists
- In Shop → Available blocked while OPEN maintenance exists
- Delete blocked for ON_TRIP / draft-active trips / open maintenance
- Vehicles with trip history are retired instead of hard-deleted
