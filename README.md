# PPDK Learn

## Setup (first time)
1. Copy `backend/.env.example` to `backend/.env` and fill in the values
2. `cd backend && npm install && npm run db:setup`
3. `cd frontend && npm install`

## Tests
- `cd backend && npm test` runs the security (RBAC) tests: 401 / 403 / 200 for every protected endpoint.
  They use a fresh in-memory database, so they never touch `ppdk.db`.

## Run (two terminals)
- Terminal 1: `cd backend && npm run dev`
- Terminal 2: `cd frontend && npm run dev`, then open http://localhost:5173