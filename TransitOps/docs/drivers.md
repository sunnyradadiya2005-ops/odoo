# Drivers Module (Step 9)

## API (`/api/drivers`) — Admin, Safety Officer

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List (search, status, expired filter, sort, pagination) |
| GET | `/options?dispatchableOnly=true` | Available + valid license |
| GET | `/:id` | Detail + recent trips |
| POST | `/` | Create |
| PUT/PATCH | `/:id` | Update |
| DELETE | `/:id` | Delete (or suspend if trip history) |

## Business rules
- License number unique
- Expired license cannot be set to Available
- Updating expiry to past auto-moves Available → Off Duty
- `assertLicenseValidForDispatch()` ready for Trip dispatch (Step 10)
- On Trip → Available blocked while DISPATCHED trip exists
- Drivers with history are suspended instead of hard-deleted
