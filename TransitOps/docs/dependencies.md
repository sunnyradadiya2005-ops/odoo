# Dependency verification checklist for TransitOps (Step 4)

Verified: 2026-07-12 — `npm audit` clean on client & server.

## Frontend (client) — 0 vulnerabilities
- react / react-dom
- react-router-dom
- axios
- react-hook-form + yup + @hookform/resolvers
- chart.js / react-chartjs-2
- react-icons
- react-toastify
- vite / @vitejs/plugin-react

## Backend (server) — 0 vulnerabilities
- express
- @prisma/client / prisma
- bcrypt ^6.0.0
- jsonwebtoken
- multer
- nodemailer ^9.0.3
- json2csv
- pdfkit
- morgan / helmet / cors / express-rate-limit
- express-validator / dotenv
