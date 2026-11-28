# Finora
Personal finance and resource management platform. Next.js 15 (App Router), strict TypeScript, Tailwind 4, PostgreSQL, Prisma, Zod, Vitest.

## Status
Implemented: schema for all planned entities, auth (register, login, logout), transactions API (validated, filtered, paginated, user-scoped), atomic transfers, balances, money library with tests, landing page, login page, overview page computed from the database, demo seed.
Not yet built: budgets/goals/subscriptions/assets/calendar/analytics/insights UI and APIs, recurring-transaction runner, receipt uploads, CSV import/export, command palette, charts, onboarding, shadcn/ui, Motion, React Hook Form, Playwright, API tests against a database, committed migrations. No bank syncing is or will be simulated.

## Run locally (Windows, Git Bash)
```bash
cp .env.example .env            # then set SESSION_SECRET (openssl rand -base64 32)
docker compose up -d            # PostgreSQL; or point DATABASE_URL at your own instance
npm install
npx prisma migrate dev --name init   # creates and commits the first migration
npm run db:seed                 # demo@finora.local / demo-password-123
npm run dev                     # http://localhost:3000
npm test && npm run typecheck && npm run build
```

## Deploy
Any Node host plus managed PostgreSQL (Vercel + Neon, Railway, Fly.io). Set `DATABASE_URL` and `SESSION_SECRET`, run `npm run db:deploy` on release, then `npm run build && npm start`.

See `docs/ARCHITECTURE.md`.
# finora
