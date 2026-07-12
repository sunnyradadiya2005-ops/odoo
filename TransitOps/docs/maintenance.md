# Maintenance Module (Step 11)

## API (`/api/maintenance`) — Admin, Fleet Manager

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List (search, status, type, sort, pagination) |
| GET | `/:id` | Detail |
| POST | `/` | Open maintenance |
| PUT/PATCH | `/:id` | Update open record |
| POST | `/:id/close` | Close job |
| DELETE | `/:id` | Delete (restores Available if last open job) |

## Business rules
- Open → Vehicle **In Shop**
- Close → Vehicle **Available** (only if no other OPEN jobs; never if Retired/On Trip)
- Cannot open for Retired / On Trip / vehicles with draft or dispatched trips
- Closed records are read-only
