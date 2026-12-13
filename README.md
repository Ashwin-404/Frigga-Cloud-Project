# PlacementHub – Placement Management System

A full-stack MERN app where students register, manage their profile, check eligibility and apply to placement drives, and admins manage drives and application statuses.

## Features
- Student registration/login (JWT + bcrypt); admin login (admin is seeded, never self-registered)
- Student profile: department, CGPA, skills
- Admin dashboard: stats, drive CRUD, view applicants, update status (applied → shortlisted / rejected / selected)
- Students view drives, see **eligibility with reasons**, apply, and track status
- Search (company/role) and filter (department, status, "only eligible for me")
- Role-based route protection, validation (express-validator), centralized error handling

## Tech stack
React (Vite), React Router, Axios, Bootstrap · Node, Express (MVC) · MongoDB + Mongoose · JWT, bcryptjs · Jest + Supertest

## Project structure
```
server/src/  config · models · controllers · routes · middleware · utils · app.js · server.js
server/tests/  api.test.js (integration) · eligibility.test.js (unit)
client/src/  api · context · components · pages · App.jsx · main.jsx
docs/AI_LOG.md
```

## Setup
Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1. Backend
cd server
cp .env.example .env        # edit JWT_SECRET (and MONGO_URI if using Atlas)
npm install
npm run seed                # creates admin + 3 sample drives
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

**Demo logins**
- Admin: `admin@placementhub.com` / `Admin@123` (from `.env`)
- Student: register via the UI. Sample drive eligibility: Frigga Cloud needs CGPA ≥ 7 and CSE/IT.

### Environment variables (`server/.env`)
| Name | Purpose |
|---|---|
| PORT | API port (5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret for signing tokens (use a long random string) |
| JWT_EXPIRES_IN | Token lifetime, e.g. `7d` |
| CLIENT_URL | Allowed CORS origin |
| ADMIN_EMAIL / ADMIN_PASSWORD | Used by `npm run seed` |

`client/.env`: `VITE_API_URL=http://localhost:5000/api`

## API reference
All routes except register/login require `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Success | Errors |
|---|---|---|---|---|
| POST | /api/auth/register | public | 201 | 400, 409 |
| POST | /api/auth/login | public | 200 | 400, 401 |
| GET | /api/auth/me | any | 200 | 401 |
| GET / PUT | /api/students/profile | student | 200 | 400, 401, 403 |
| GET | /api/students | admin | 200 | 401, 403 |
| GET | /api/drives?q=&department=&status=&eligible=true | any | 200 | 401 |
| GET | /api/drives/:id | any | 200 | 400, 404 |
| POST | /api/drives | admin | 201 | 400, 403 |
| PUT | /api/drives/:id | admin | 200 | 400, 403, 404 |
| DELETE | /api/drives/:id | admin | 200 | 403, 404 |
| POST | /api/applications `{driveId}` | student | 201 | 400 (closed), 403 (not eligible), 404, 409 (duplicate) |
| GET | /api/applications/mine | student | 200 | 401 |
| GET | /api/applications/drive/:driveId | admin | 200 | 403 |
| PATCH | /api/applications/:id/status `{status}` | admin | 200 | 400, 403, 404 |
| GET | /api/applications/stats | admin | 200 | 403 |

## Testing

### Automated
```bash
cd server && npm test
```
`api.test.js` uses `mongodb-memory-server` (downloads a MongoDB binary on first run, so it needs internet once). It covers registration, validation, login, RBAC (403), drive CRUD, search/filter, eligibility (403), duplicate apply (409) and status updates. `eligibility.test.js` is DB-free.

### Manual (curl)
```bash
API=http://localhost:5000/api

# Admin login
ADMIN=$(curl -s -X POST $API/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@placementhub.com","password":"Admin@123"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")

# Register a student (CGPA 6, CSE)
STUDENT=$(curl -s -X POST $API/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Asha","email":"asha@test.com","password":"secret1","department":"CSE","cgpa":6}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")

# Student on admin route -> 403
curl -i -X POST $API/drives -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" -d '{}'

# List drives (note eligibility + reasons)
curl -s "$API/drives?q=frigga" -H "Authorization: Bearer $STUDENT"

# Apply while ineligible (CGPA 6 < 7) -> 403, copy a drive _id from the list above
curl -i -X POST $API/applications -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" -d '{"driveId":"<DRIVE_ID>"}'

# Raise CGPA, apply -> 201, apply again -> 409
curl -s -X PUT $API/students/profile -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" -d '{"cgpa":7.5}'
curl -i -X POST $API/applications -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" -d '{"driveId":"<DRIVE_ID>"}'
curl -i -X POST $API/applications -H "Authorization: Bearer $STUDENT" -H "Content-Type: application/json" -d '{"driveId":"<DRIVE_ID>"}'

# Admin updates status
curl -s -X PATCH $API/applications/<APPLICATION_ID>/status -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" -d '{"status":"shortlisted"}'
```

## Design decisions
- **MVC + separate `app.js`/`server.js`** so tests import the app without opening a port.
- **Eligibility in one util** (`utils/eligibility.js`) used by both the drive list (UI badges) and apply endpoint (server-side enforcement), so the rules can't drift apart.
- **Admin is seeded**, and `role` is forced to `student` on registration to prevent privilege escalation.
- **Unique compound index** on (student, drive) enforces no duplicate applications at DB level.
- **Whitelisted fields** on profile/drive updates (no mass assignment).
- `bcryptjs` instead of `bcrypt` to avoid native build issues.

## Known limitations
- JWT is stored in `localStorage` (simple, but exposed to XSS); httpOnly cookies would be safer.
- No password reset, email verification, or refresh tokens.
- No pagination on drives/applicants lists.
- Admin cannot create other admins from the UI.
- A student's CGPA is self-reported and not verified.
- Deadline check uses server time; a deadline date counts as the start of that day (UTC).
- No rate limiting or file/resume uploads.
- Frontend has no automated tests.
