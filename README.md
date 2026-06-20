# Kamai — Personal Finance Tracker

A full-stack finance tracking application that lets users record income and
expenses, categorize spending, and visualize their financial trends through
an interactive dashboard.

## Features

- Secure authentication (JWT-based, with hashed passwords)
- Add, edit, and delete income/expense transactions
- Categorized spending (Food, Transport, Housing, Utilities, etc.)
- Dashboard with a category breakdown (pie chart) and an income vs. expense
  trend (line chart) powered by Recharts
- REST API backend with clean route separation (auth, transactions,
  dashboard)

## Tech Stack

- **Frontend:** React, React Router, Recharts, Axios, Vite
- **Backend:** Node.js, Express, JWT, bcrypt
- **Storage:** lowdb (file-based JSON store — swap for MongoDB/PostgreSQL
  for production use)

## Project Structure

```
kamai/
├── backend/
│   ├── src/
│   │   ├── server.js          # Express app entry point
│   │   ├── auth.js            # JWT signing & auth middleware
│   │   ├── db.js              # lowdb setup
│   │   ├── routes.auth.js     # /api/auth/*
│   │   ├── routes.transactions.js  # /api/transactions/*
│   │   └── routes.dashboard.js     # /api/dashboard/*
│   └── data/db.json           # local JSON "database"
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   └── Transactions.jsx
        ├── AuthContext.jsx
        ├── api.js
        └── App.jsx
```

## Setup

**Backend:**
```bash
cd backend
cp .env.example .env   # set a real JWT_SECRET
npm install
npm run dev             # runs on http://localhost:4000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev              # runs on http://localhost:5173
```

The frontend dev server proxies `/api` requests to the backend, so both
need to be running locally.

## API Overview

| Method | Endpoint                  | Description                  |
|--------|----------------------------|-------------------------------|
| POST   | `/api/auth/register`       | Create a new account          |
| POST   | `/api/auth/login`          | Log in, returns JWT           |
| GET    | `/api/transactions`        | List current user's transactions |
| POST   | `/api/transactions`        | Create a transaction          |
| PUT    | `/api/transactions/:id`    | Update a transaction          |
| DELETE | `/api/transactions/:id`    | Delete a transaction          |
| GET    | `/api/dashboard/summary`   | Totals, category breakdown, monthly trend |

All `/api/transactions/*` and `/api/dashboard/*` routes require a
`Authorization: Bearer <token>` header.

## Notes

This is a from-scratch, standalone rebuild for portfolio purposes, built
to demonstrate the same skills (full-stack architecture, REST API design,
authentication, data visualization) described on the resume. It uses a
lightweight file-based store instead of a managed database to keep setup
simple; swapping in MongoDB or PostgreSQL would be a natural next step for
a production deployment.

## Possible Extensions

- Swap lowdb for a real database (PostgreSQL + Prisma, or MongoDB)
- Add budget limits per category with alerts
- Add CSV export of transactions
- Deploy backend to Render/Railway and frontend to Vercel/Netlify for a
  live demo link
