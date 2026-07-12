# TransitOps Database Setup (PostgreSQL + Prisma)

## Prerequisites
- PostgreSQL 14+ running locally
- Database user with create privileges

## Create database

```sql
CREATE DATABASE transitops;
```

Or via CLI:

```bash
psql -U postgres -c "CREATE DATABASE transitops;"
```

## Configure connection

Edit `server/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/transitops?schema=public"
```

## Apply schema

```bash
cd server
npm run prisma:generate
npm run prisma:migrate
```

## Inspect data

```bash
npm run prisma:studio
```

## Models overview

| Model | Table | Purpose |
|-------|-------|---------|
| User | users | RBAC accounts |
| RefreshToken | refresh_tokens | JWT refresh rotation |
| Vehicle | vehicles | Fleet inventory |
| Driver | drivers | Driver + license |
| Trip | trips | Dispatch workflow |
| Maintenance | maintenance | Shop / repair |
| FuelLog | fuel_logs | Fuel consumption |
| Expense | expenses | Operational costs |
| Notification | notifications | In-app alerts |
| Document | documents | RC / Insurance / PUC / License files |
