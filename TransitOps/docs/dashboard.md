# Dashboard (Step 7)

## API
`GET /api/dashboard` — JWT + `dashboard` permission (Admin, Fleet Manager)

Returns:
- `cards` — KPI metrics
- `charts` — trips/month, fuel cost, expense breakdown, vehicle/driver status, maintenance cost
- `notifications` — latest 8

## UI
- App shell: Sidebar, Navbar, Breadcrumb
- Dark mode toggle (theme tokens)
- Stat cards + Chart.js visualizations
- Role-filtered navigation
