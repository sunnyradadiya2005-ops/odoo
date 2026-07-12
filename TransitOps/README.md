# TransitOps

**Smart Transport Operations Platform** — a modular Transport ERP built for an Odoo ERP Hackathon.

## Team Members

- Sunny Radadiya
- Jenil Sutariya
- Aayysh Tilva
- Veer Bhalodiya

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React (JSX), React Router, Context API, Axios, React Hook Form, Yup, Chart.js, React Icons, React Toastify, CSS Modules |
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (access + refresh), bcrypt |
| Files | Multer |
| Email | Nodemailer |
| Export | json2csv, pdfkit |

## Features

- RBAC: Admin, Fleet Manager, Driver, Safety Officer, Financial Analyst
- Vehicles, Drivers, Trips (Draft → Dispatched → Completed/Cancelled)
- Maintenance (Open → In Shop / Close → Available)
- Fuel, Expenses, Dashboard charts, Reports (CSV/PDF)
- Global search, notifications, dark mode
- License expiry reminders (7 days) via email + in-app notifications
- Document uploads (RC, Insurance, PUC, Driving License)

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Database

```sql
CREATE DATABASE transitops;
```

### 2. Backend

```bash
cd server
cp .env.example .env
# Edit DATABASE_URL, JWT secrets, optional EMAIL_USER / EMAIL_PASS
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```

API: `http://localhost:5000/api`

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5173`

### Root helpers

```bash
cd TransitOps
npm run install:all
npm run dev:server
npm run dev:client
```

## Environment (`server/.env`)

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/transitops?schema=public"
JWT_SECRET="..."
JWT_REFRESH_SECRET="..."
EMAIL_USER=""
EMAIL_PASS=""
PORT=5000
CLIENT_URL="http://localhost:5173"
```

## Seed logins

Password for all: `TransitOps@2026`

| Email | Role |
|-------|------|
| raven.k@transitops.in | Admin |
| fleet@transitops.in | Fleet Manager |
| dispatch@transitops.in | Fleet Manager (Dispatcher) |
| safety@transitops.in | Safety Officer |
| finance@transitops.in | Financial Analyst |
| alex.driver@transitops.in | Driver |
| priya.driver@transitops.in | Driver |

## Business rules (highlights)

- Unique vehicle registration & driver license
- Dispatch requires Available vehicle/driver, valid license, cargo ≤ capacity, no duplicate active assignments
- Dispatch → vehicle/driver On Trip; Complete/Cancel → Available
- Maintenance Open → In Shop; Close → Available
- Retired vehicles never become Available
- Expired licenses cannot dispatch

## API overview

- `POST /api/auth/login`, `/api/auth/refresh`, `/api/auth/me`
- `/api/vehicles`, `/api/drivers`, `/api/trips`, `/api/maintenance`
- `/api/fuel`, `/api/expenses`, `/api/reports`, `/api/dashboard`
- `/api/notifications`, `/api/documents`, `/api/users`

## Project structure

```
TransitOps/
  client/   React SPA
  server/   Express API + Prisma
  docs/     Module notes
  README.md
```

## License

MIT — built for hackathon demonstration.
