# CARBONA — Frontend Audit (Internal)

Reference inputs: hero screenshot (WhatsApp image), namethatui.com design reference.

## 7. Refinement pass (namethatui.com fidelity, executed)

A second audit of the built page (browser-verified at 320/390/768/820/1440px)
identified and fixed the following. Brand identity untouched throughout.

**Bugs fixed**
- Hero h1 scale inversion: `sm:text-6xl` (60px) was larger than `lg:` (51px).
  Now a monotonic scale — 40 → 48 → 54.4 → 62.4px.
- Sector strip edge fades used `--background` against a `cream-deep/60`
  surface; strip is now solid `cream-deep` with matched fades.
- Dead `lg:col-span-6` class overridden by the wide/narrow split in Platform.
- Pricing CTAs now bottom-aligned (features list is `flex-1`).

**namethatui signatures adopted**
- `.demo-mat` — warm Carbona take on the dotted blueprint demo surface;
  every product mock (How-it-works, Platform cards) is staged on one.
- `.num-badge` — mono tabular numbered badges (How-it-works steps, Industries).
- `.marker-highlight` — gold highlighter stroke under the hero key phrase
  (their amber marker, adapted to the Carbona gold accent).
- Always-on hairline header — `bg-cream/80 + backdrop-blur + border-b/70`,
  no scroll-state switching; scroll listener removed.
- Mono count label: FAQ eyebrow reads `FAQ · 06`.
- Gold "RECOMMENDED" tag on the featured pricing card (marker accent language).

**Polish**
- CollectMock emoji icons (⚡⛽🚚) replaced with Lucide Zap/Fuel/Truck.
- Display tracking tightened to -0.02em (namethatui headword treatment).
- CTA headline contrast raised (`cream/70` → `cream/85`); compliance muted
  span to `/65`; radial glow blobs softened.
- Card hover transitions standardized to 150ms color-only (reduced-motion safe).

**Browser verified**
- Early-access form: success state + toast; Prisma insert committed (35ms).
- Product dropdown, mobile sheet, demo dialog, anchor offsets (88px) all work.
- No horizontal overflow at 320/390/768/1440; lint clean; no runtime errors.

## 0. State of the codebase

At the start of the rebuild, the project contained a generic starter scaffold:
`src/app/page.tsx` rendered a placeholder logo, `globals.css` had default shadcn
neutral tokens, and the layout contained starter metadata. There was **no
existing Carbona implementation in code** — the established Carbona identity
lived in the provided hero screenshot. Therefore this rebuild treated the
screenshot as the source of truth for brand identity, and namethatui.com as the
reference for execution quality.

Constraint: the user-visible surface is the `/` route only, so all "pages"
(Product, Solutions, Resources, Pricing) are implemented as anchor-linked
sections of one long-form landing page.

## 1. What is good and MUST be preserved (from the reference image)

- **Palette** — warm cream paper (`#FCF4DC` / `#FCECD5` wave tints), deep forest
  green (`#044C1C` nav CTA), sage chip backgrounds (`#E4ECD4`), near-black
  green-tinted ink.
- **Mascot/logo** — Egyptian pyramid character with ankh, leaves and ledger +
  Arabic wordmark "كربونا" over "CARBONA". Extracted exactly via flood-fill
  keying (`public/mascot.png`); wordmark rebuilt with Cairo (bold) so it stays
  crisp at all sizes.
- **Globe render** — 3D earth focused on Africa with green pin on Egypt
  (`public/globe.png`), soft natural ground shadow kept.
- **Hero concept** — badge ("For a Cleaner, More Sustainable Egypt"), serif
  display headline with green emphasis phrase, subcopy ("Calculate, analyze, and
  reduce… built for Egyptian businesses"), dual CTA (Get Started →, Watch Demo),
  four feature chips (Accurate Calculations / Scope 1,2 & 3; AI-Powered Insights;
  Egyptian Regulations; Professional Reports).
- **Nav architecture** — Product, Solutions, Resources dropdowns + Pricing,
  Log in, Get Started.
- **Atmosphere** — soft organic wave shapes on cream, calm and warm.

## 2. What looks unprofessional / unfinished in the reference

- Typography hierarchy driven by very large serif with tight tracking; body text
  proportionally weak; no deliberate scale.
- Feature chips are flat, equal-width boxes with no rhythm; icons are generic.
- No structure below the hero — the concept stops after one screen.
- Background waves are soft but arbitrary; no compositional system.
- Button and badge treatments are passable but unrefined (radii, paddings,
  focus states, hover states unspecified).

## 3. Design direction adopted (namethatui.com lessons)

- **Editorial precision** — small, deliberate type scale; medium/semibold over
  heavy bold everywhere; generous but disciplined whitespace.
- **Monospace micro-labels** — Geist Mono eyebrows like `01 — CALCULATE`,
  data annotations, `SCOPE 1 · 2 · 3` tags.
- **Product demos inside cards** — instead of stock illustrations, small CSS
  mockups of the actual product (emissions table, insight cards, compliance
  checklist, report doc) in the namethatui "demo card" style: white surface,
  hairline borders, small radii, precise mini-UI.
- **Restrained effects** — hairline borders over shadows; one accent color
  (forest green) used deliberately; no glassmorphism, no glows, no floating
  blobs; motion limited to gentle fade/rise reveals and a marquee.
- **Comparison/clarity layouts** — side-by-side demos, numbered steps, tables.

## 4. Consolidation plan

- Single design-token layer in `globals.css` (cream + forest palette mapped to
  shadcn variables); no per-page overrides.
- One `Section` / `SectionHeading` system (eyebrow, title, lede) used by all
  sections.
- One nav component (desktop dropdowns + mobile sheet) instead of duplicated
  menus.
- Content data centralized in `src/lib/content.ts` to avoid copy drift.
- Lucide icons only; no icon mixing.

## 5. Page architecture (`/`)

1. Sticky navbar (dropdowns, mobile sheet)
2. Hero (identity preserved, refined proportions)
3. Sector marquee strip (text-only, restrained)
4. How it works — Calculate → Analyze → Reduce → Report (numbered, mono steps)
5. Platform bento — four pillars from the hero chips, expanded with product
   mockups
6. Compliance band (deep green) — Egyptian regulations focus + dashboard mockup
7. Industries served (five sectors, consistent cards)
8. Pricing (Starter free / Business / Enterprise — no invented hard prices)
9. FAQ (accordion)
10. CTA with early-access form → `POST /api/early-access` (Prisma SQLite)
11. Footer (deep green, mascot, Arabic tagline)

## 6. Risks / decisions

- No invented testimonials, client logos, or numeric claims. Sector strip lists
  target industries, not customers. Pricing avoids fabricated figures.
- Light theme only — the cream/forest identity is the brand; dark mode is out of
  scope for a single-identity marketing surface.
- Fonts: Fraunces (display serif, matches reference headline character), Geist
  Sans (UI/body, matches namethatui), Geist Mono (labels), Cairo (Arabic
  wordmark only).

## 8. Architecture & performance pass (Senior Frontend audit)

Scope: dependency audit, dead-code removal, route-level code splitting,
type-safety restoration. UI, features, EN/AR RTL, auth, API contracts and
deployment config untouched.

**Findings (baseline)**
- Single-route app (hash SPA inside Next.js App Router) statically imported
  every view in `app-root.tsx`: landing visitors downloaded auth + dashboard +
  recharts + admin + settings code before first paint.
- 34 of 68 runtime dependencies were unused (installed by the initial shadcn
  scaffold, never wired: dnd-kit, mdxeditor, next-auth, next-intl,
  react-syntax-highlighter, tanstack-table, 13 radix primitives, form stack,
  carousel/OTP/command/drawer stack, date-fns, uuid, ...).
- 41 dead files: 14 superseded landing sections (`hero.tsx`, `navbar.tsx`,
  `mocks.tsx`, `pricing.tsx`, ...) and 27 unused shadcn ui components + hook.
- `next.config.ts` had `typescript.ignoreBuildErrors: true` masking real type
  errors; `/api/early-access` referenced a Prisma model missing from
  `schema.prisma` (endpoint 500s at runtime).
- Legacy v3 `tailwind.config.ts` (unused under Tailwind v4 CSS-first config).

**Changes**
- `app-root.tsx`: auth screens and all 7 workspace pages now load via
  `next/dynamic` (ssr:false, spinner fallback); landing stays statically
  server-rendered. recharts, auth and workspace code ship on navigation only.
- Removed 34 dependencies + 42 dead files + legacy tailwind config.
- Fixed `splash-screen` framer-motion variant typing, `skin.ts` rehydrate
  promise, added missing `EarlyAccess` Prisma model (db pushed, client regen).
- Removed `ignoreBuildErrors`; `tsc --noEmit` now passes clean (scaffold
  `examples/` + `skills/` excluded from typecheck — not app code).
- `landing-navbar.tsx`: authenticated inline "Dashboard" CTA hidden below `sm`
  (hamburger sheet already carries it) — fixes 8px RTL overflow at 390/320px.

**Measured (dev-server loads, identical conditions, `/` route)**
- JS requests: 50 → 31 (−38%)
- JS payload: 2251KB → 1610KB (−28.5%, unminified dev modules; production
  delta is larger in relative terms as recharts/d3 and workspace pages are
  fully deferred)
- node_modules: 1331MB → 1159MB (−13%); packages 571 → 556; deps 68 → 34
- Verified by browser: landing (EN/AR, RTL, 3D globe WebGL), login,
  dashboard (6 charts + data), records, production, reports, AI assistant,
  admin, settings, early-access API `{"ok":true}`, zero console/page errors,
  no horizontal overflow at 320/390/1440 (LTR + RTL).

**Deliberately NOT done**
- No React+Vue dual-framework or Vite migration: this is a Next.js 16
  (Turbopack) codebase; adding Vue would double framework weight with no
  measurable benefit — the exact anti-pattern the audit rules warn against.
- No TS→JS conversion: types here are thin and erased at build; conversion is
  churn with zero runtime gain.
- AR dictionary lazy-loading (≈12KB gz) — noted as future work, marginal gain.
