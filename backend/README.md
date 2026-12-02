# Backend source retained for the team

The files in `backend/api/` are the former Next.js Route Handlers. They are
preserved here with the Prisma schema and migrations, but are intentionally
outside the frontend's `src/app` tree and are not included in the static Vercel
deployment.

The frontend talks only to configured services through `src/lib/api/` and
`src/lib/ai/`. Deploy these handlers as a separately managed backend (or use the
team's backend implementation), then set the frontend API URLs in Vercel. The
handlers' SQLite and server-secret requirements must be addressed on that
backend; they are not frontend deployment requirements.
