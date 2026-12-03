# Alumni Networking and Career Portal

A web platform connecting students, alumni, institutions, recruiters, and a platform admin for mentorship, job/internship postings, discussion forums, events, and real-time messaging.

## Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Socket.IO client — `frontend/`
- **Backend:** Node.js, Express, Socket.IO — `backend/`
- **Database:** PostgreSQL (hosted on [Neon](https://neon.tech)), accessed via Prisma
- **Auth:** JWT + bcrypt

Only the database runs in the cloud. The frontend and backend both run locally.

## Project structure

```
backend/     Express API, Prisma schema, Socket.IO server
frontend/    React (Vite) single-page app
```

## Setup

Requires Node.js 20+ and a PostgreSQL connection string (e.g. from Neon).

```bash
# Backend
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npx prisma migrate deploy
npx prisma generate
npm run seed            # loads demo data

# Frontend
cd ../frontend
npm install
```

## Running

Two terminals:

```bash
cd backend && npm run dev     # http://localhost:4000
cd frontend && npm run dev    # http://localhost:5173
```

## Demo accounts

All accounts of the same role share one password. A few examples (seeded by `npm run seed`):

| Role | Email | Password |
|---|---|---|
| Admin | admin@ancp.com | Admin@123 |
| Institution | acharya@ancp.com | Institute@123 |
| Student | student1@ancp.com | Student@123 |
| Alumni | alumni1@ancp.com | Alumni@123 |
| Recruiter | recruiter1@ancp.com | Recruiter@123 |

## Testing

```bash
cd backend
npm run dev                        # in one terminal
node scripts/whitebox-test.mjs     # in another, once the server is up
```
