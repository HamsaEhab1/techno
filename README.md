# Raghebati

A Next.js app for organizing university preferences (رغباتك الجامعية). Everything lives in this one folder — no sub-projects.

## Requirements

- Node.js 20.9+ (tested on v24)
- npm

## Quick start

```bash
npm install        # installs everything (first time only)
npm run db:setup   # applies database migrations and seeds data (first time only)
npm run dev        # starts the dev server at http://localhost:3000
```

Then open http://localhost:3000

### Windows: one-click start

Double-click `start.bat` — it installs dependencies, sets up the database, and starts the server automatically.

## Useful commands

| Command            | What it does                                      |
| ------------------ | ------------------------------------------------- |
| `npm run dev`      | Start the Next.js dev server                      |
| `npm run build`    | Create a production build                         |
| `npm run start`    | Run the production build (after `npm run build`)  |
| `npm run lint`     | Run ESLint                                        |
| `npm run typecheck`| Run TypeScript type checking                      |
| `npm run db:setup` | Apply migrations and seed the database            |

## Configuration

Copy `.env.example` to `.env` if it does not exist:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require"
AUTH_SECRET=replace-me-with-a-long-random-secret
```

`DATABASE_URL` must point to a PostgreSQL database (e.g. a free Neon or Supabase instance). The app is deployed on Vercel.
