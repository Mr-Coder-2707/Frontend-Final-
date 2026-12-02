# Deployment guide

## Frontend deployment

The frontend is a Next.js 16 App Router application that builds as a static
site. It does not need a database, persistent filesystem, backend, or AI service
to render the public landing page. The app still builds with Next.js, while
`vercel.json` selects Vercel's `Other` framework preset so Vercel serves the
static export from `out/` instead of invoking its Next.js output adapter.

1. Connect the branch you intend to deploy and keep the existing project domain
   settings unchanged.
2. Use the repository root as the project root and Node.js 24 or newer.
3. Use the detected install command (`pnpm install --frozen-lockfile`). Vercel
   runs `npm run build` (`next build`) and serves the static `out/` directory.
4. Configure the optional build-time environment variables below. Keep API
   values blank for a disconnected preview.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical production origin. If omitted on Vercel, the site uses Vercel's production project domain when available. Do not set a preview URL as the production canonical. |
| `NEXT_PUBLIC_API_BASE_URL` | Optional backend origin and base path, for example `https://api.example.com/api`. When empty, backend requests fail fast with a service-unavailable state; the frontend never falls back to a same-origin API. |
| `NEXT_PUBLIC_AI_API_BASE_URL` | Optional AI service origin/base path. The adapter calls `/chat`, `/conversations`, and `/conversations/{id}` under this URL. When empty, chat is disconnected and no reply is fabricated. |

`NEXT_PUBLIC_*` values are public and are embedded at build time. Never put
tokens, database URLs, Gemini keys, or other credentials in these variables.
Deploy preview environments with blank or staging-only service URLs to avoid
connecting previews to production data.

The app's internal workspace/auth navigation uses hash URLs such as
`/#/dashboard`; refreshing those URLs serves the static root page and retains
the route client-side. Public marketing sections use fragment links such as
`/#product`.

## Backend and AI integration

The former Next.js API handlers are preserved under `backend/api/`, along with
the Prisma schema and migrations, but are outside the frontend route tree and
are not deployed with the static site. The frontend calls only the centralized
adapters in `src/lib/api/` and `src/lib/ai/`.

The backend base URL should expose the existing `/auth`, `/records`,
`/reports`, `/settings`, `/analytics`, and related endpoint contracts. The AI
base URL should provide:

- `POST /chat` with `{ message, conversationId?, attachments? }`, returning
  `{ conversationId, title, reply }`.
- `GET /conversations` returning `{ conversations }`.
- `GET /conversations/{id}` returning `{ conversation }`.
- `DELETE /conversations/{id}` and `DELETE /conversations`.

For cross-origin services, allow the exact Vercel deployment origins through
CORS. The current backend adapter uses cookie credentials; authentication
should be implemented with secure, HttpOnly cookies or a team-approved token
exchange. AI provider credentials must remain server-side on the AI service.
The preserved handlers' SQLite and server-secret requirements apply only if
the team separately deploys that backend source; SQLite files are not included
in the frontend output.

## SEO and indexing

The public, server-rendered landing page is the only indexable page in the
current URL structure. Sitemap and robots metadata are generated from the site
origin, and `public/llms.txt` summarizes only information already published by
the site. Auth and application hash routes receive `noindex, nofollow` after
client routing; they are not added to the sitemap. The existing `src/app/icon.png`
continues to provide the app icon.

## Local checks

```sh
pnpm test
pnpm exec tsc --noEmit
pnpm exec eslint src
pnpm run build
```

Tests use Node's built-in test runner and need no live API or AI credentials.
The production build may require network access to download the existing
`next/font/google` font families during the build.
