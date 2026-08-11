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
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/DBNAME?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME"
AUTH_SECRET=replace-me-with-a-long-random-secret
```

- `DATABASE_URL` — the app's runtime connection (pooled URL if your host provides one; on Supabase use the **Transaction pooler**, port `6543`, with `?pgbouncer=true`).
- `DIRECT_URL` — a direct/non-pooled connection that Prisma uses for migrations. **Must not be the transaction pooler.** On Supabase use the **Session pooler** (port `5432`) or the direct `db.<ref>.supabase.co:5432` connection. (Migrations hang if `DIRECT_URL` points at the transaction pooler.)
- `AUTH_SECRET` — any long random string, e.g. `openssl rand -hex 32`.

## Deploy on Vercel

1. Create a free Postgres database:
   - **Vercel Postgres (Neon)**: in your Vercel project, open the **Storage** tab → **Create Database** → **Postgres** (free plan) → attach it to the project. Vercel adds the env vars automatically.
   - Or **Neon** / **Supabase** directly and copy its connection strings.
2. Set the project's environment variables (Settings → Environment Variables):
   - `DATABASE_URL` (the pooled connection string)
   - `DIRECT_URL` (the direct / session-pooler connection string — not the transaction pooler)
   - `AUTH_SECRET`
3. Push the repo to GitHub and import it in Vercel. The build runs `prisma generate && prisma migrate deploy && next build`, so tables are created automatically on first deploy.
4. **One-time seed** (populates the ~180 institutions). From your local machine with the same env vars set, run:

   ```bash
   npm run db:seed
   ```

5. Deploy again (or open the app) and you're live.
