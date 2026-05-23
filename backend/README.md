# Enterprise HRMS — Backend API Server

## Overview

Node.js + Express multi-microservice backend for the Enterprise HRMS platform.
Runs 6 independent Express apps on separate ports, all sharing a single PostgreSQL database on Render.

## Architecture

```
server/
├── server.js          ← Main entry — spawns 6 microservices
├── .env               ← Backend secrets ONLY (never commit this)
├── .env.example       ← Template for setting up the env
├── package.json       ← Backend dependencies
│
├── auth/
│   ├── middleware.js  ← JWT verify middleware
│   └── routes.js      ← Login + change-password routes
│
├── config/
│   └── database.js    ← PostgreSQL connection pool
│
└── db/
    ├── index.js       ← DB query helpers (getAll, bulkInsert, clearTable)
    └── schema.sql     ← Auto-applied on startup
```

## Microservices (Ports)

| Port | Microservice         | Routes Prefix    |
|------|----------------------|------------------|
| 5001 | Employee Service     | `/api/employees` |
| 5002 | Leave & Attendance   | `/api/leaves`, `/api/attendance` |
| 5003 | Payroll Engine       | `/api/payroll`   |
| 5004 | IT/Helpdesk          | `/api/tickets`   |
| 5005 | Asset Management     | `/api/assets`    |
| 5006 | Compliance & Audit   | `/api/audit`     |

## Setup

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment
Copy the example and fill in your values:
```bash
cp .env.example .env
```

Edit `server/.env`:
```env
DATABASE_URL=postgresql://user:password@host/dbname
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAIL=admin@yourcompany.com
ADMIN_PASSWORD_HASH=<bcrypt hash>
CORS_ORIGINS=http://localhost:5173
```

### 3. Start the Server
```bash
npm start
```

All 6 microservices start simultaneously. The PostgreSQL schema is auto-initialized on first run.

## Environment Variables

| Variable              | Description                          |
|-----------------------|--------------------------------------|
| `DATABASE_URL`        | PostgreSQL connection string         |
| `JWT_SECRET`          | Secret for signing JWT tokens        |
| `ADMIN_EMAIL`         | Super admin email address            |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash of the admin password    |
| `CORS_ORIGINS`        | Comma-separated allowed origins      |

> **Note:** `VITE_*` environment variables belong in the **frontend** root `.env` — not here.
