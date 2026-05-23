# Enterprise HRMS — Project Root

## Folder Structure

```
project/
├── frontend/          ← React 19 + TypeScript + Vite (UI Layer)
├── backend/           ← Node.js + Express API (Server Layer)
└── client project/    ← Original backup (can be deleted once confirmed)
```

---

## Running the Project

### 1. Start Backend (API Server — 6 Microservices)
```powershell
cd backend
npm install      # first time only
node server.js
```
Starts 6 services on ports 5001–5006.

### 2. Start Frontend (React App)
```powershell
cd frontend
npm install      # first time only
npm run dev
```
Runs at **http://localhost:5173**

---

## Environment Files

| File | Purpose |
|---|---|
| `frontend/.env` | `VITE_*` API URLs — exposed to browser |
| `backend/.env` | `DATABASE_URL`, `JWT_SECRET`, admin credentials — **never expose** |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, TailwindCSS, Recharts |
| Backend | Node.js, Express, PostgreSQL (Render), bcrypt, JWT |
| Auth | JWT Bearer tokens, role-based access control |
| Database | PostgreSQL (cloud hosted on Render) |
