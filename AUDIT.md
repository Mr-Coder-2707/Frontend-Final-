# CARBONA — Frontend Audit (Internal)

Reference inputs: hero screenshot (WhatsApp image), namethatui.com design reference.

## 0. State of the codebase

The sandbox project contains only the default Z.ai scaffold: `src/app/page.tsx`
renders a placeholder logo, `globals.css` has default shadcn neutral tokens,
`layout.tsx` has Z.ai metadata. There is **no existing Carbona implementation in
code** — the established Carbona identity lives entirely in the provided hero
screenshot. Therefore this rebuild treats the screenshot as the single source of
truth for brand identity, and namethatui.com as the reference for execution
quality.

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
