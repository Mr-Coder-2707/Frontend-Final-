# CARBONA

CARBONA is a bilingual (English and Arabic) carbon accounting frontend for Egyptian businesses. It is built with the Next.js App Router, React, TypeScript, Tailwind CSS, and shadcn-style UI components.

## Project layout

- `src/app/` contains the Next.js App Router entry point, global styles, metadata, sitemap, and robots route.
- `src/components/` contains the landing page, authentication screens, workspace views, and shared UI.
- `src/lib/api/` and `src/lib/ai/` contain clients for separately hosted backend and AI services.
- `backend/api/` preserves API handler source and `prisma/` contains its database schema and migrations. These handlers are **not** part of the static frontend deployment.
- `public/` contains website assets, including `llms.txt`.

There is one frontend application in this repository. The public landing page is server-rendered at build time. The sign-in and workspace experience uses client-side hash routes such as `/#/dashboard`.

## Requirements

- Node.js 24 or newer
- pnpm (the repository includes `pnpm-lock.yaml`)
- Network access during the first install and production build; Next.js downloads the configured Google font files at build time

## Install and run locally

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

On Windows PowerShell, replace the copy command with `Copy-Item .env.example .env.local`. The development server is available at `http://localhost:3000`.

The public landing page can render with the service URL variables left blank. Authentication, workspace data, and AI features require compatible services; the frontend reports a disconnected or unavailable service instead of fabricating responses.

## Environment variables

Set these public build-time variables in `.env.local` for local development or in the hosting platform for each deployment:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional canonical site origin, for example `https://example.com`. |
| `NEXT_PUBLIC_API_BASE_URL` | Optional base URL for the backend API, including its path prefix (for example `https://api.example.com/api`). |
| `NEXT_PUBLIC_AI_API_BASE_URL` | Optional base URL for the AI API. The client uses `/chat` and `/conversations` below this URL. |

`NEXT_PUBLIC_*` values are included in browser bundles. Never put passwords, API keys, signing secrets, or database credentials in them. `.env.example` also lists server-only settings used if the preserved backend/AI source is deployed separately; those credentials must be configured only on that service.

## Backend services

The frontend is configured for static export (`out/`). Dynamic Next.js API routes, database access, and server-side AI calls are not included in this deployment. The handlers in `backend/api/` are retained source, not a standalone packaged service; a separately deployed compatible backend must expose the contracts expected by `src/lib/api/`. The AI service must expose the chat and conversation endpoints described in [DEPLOYMENT.md](DEPLOYMENT.md).

The preserved backend source expects a database, a server-only `AUTH_SECRET` of at least 32 characters, and (for Gemini requests) a server-only `GEMINI_API_KEY`. Password recovery, live production telemetry, and cloud-drive imports need provider integrations that are not included here.

## Commands

```sh
pnpm dev                   # Start the development server
pnpm test                  # Run Node.js unit tests
pnpm exec tsc --noEmit     # Type-check the project
pnpm exec eslint src       # Lint application source
pnpm build                 # Build the static export into out/
```

The Prisma scripts in `package.json` apply to the preserved backend schema and require the separately configured database. They are not needed to build the static frontend.

## Production build and deployment

```sh
pnpm install --frozen-lockfile
pnpm build
```

The build emits a static site to `out/`, suitable for Vercel or another static host. Configure the output directory as `out` and provide the appropriate public site/API URLs at build time. Follow [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel settings, CORS, service contracts, SEO, and deployment boundaries.

## SEO and localization

Page metadata, canonical URL handling, Organization/WebSite structured data, sitemap, robots metadata, and `public/llms.txt` are included. The landing experience includes English and Arabic copy with RTL support in the client interface.

## Security and repository hygiene

Keep `.env.local`, service credentials, local databases, generated output, and dependency directories out of Git. `.env.example` contains placeholders only. Before publishing, review the complete Git history as well as the current changes for credentials and private data; deleting a secret from the latest tree does not remove it from earlier commits.
