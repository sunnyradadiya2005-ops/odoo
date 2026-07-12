# TransitOps — Smart Transport Operations Platform

Odoo ERP Hackathon project: a modular transport ERP for fleet operations, dispatch, drivers, maintenance, fuel & expenses, and business intelligence.

## Team Members

| Name | Role |
|------|------|
| **Sunny Radadiya** | Team Member |
| **Jenil Sutariya** | Team Member |
| **Aayysh Tilva** | Team Member |
| **Veer Bhalodiya** | Team Member |

## Project

Full application source lives in [`TransitOps/`](./TransitOps/).

| Layer | Tech |
|-------|------|
| Frontend | React (JSX), Vite, React Router, Context API, Chart.js, CSS Modules |
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (access + refresh), bcrypt, RBAC |

## Quick Start

```bash
# Backend
cd TransitOps/server
cp .env.example .env
npm install
npx prisma migrate dev
npm run seed
npm run dev

# Frontend (new terminal)
cd TransitOps/client
npm install
npm run dev
```

- **API:** http://localhost:5000  
- **App:** http://localhost:5173  

See [TransitOps/README.md](./TransitOps/README.md) for setup details, seed logins, and API overview.

## License

Built for the Odoo ERP Hackathon.
