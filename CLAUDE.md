# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

This repo contains **two independently deployed projects**:

- **Root (`/`)** — the Tycodes marketing/agency site: a Vite + React SPA deployed to Cloudflare Workers as static assets at `tycodes.dev`.
- **`Tycodes-brain/`** — a separate Cloudflare Worker (Hono API) deployed as `tycodes-auditor`, providing the backend for the site's AI website-audit tool. It has its own `package.json`, `wrangler.toml`, and lockfile — treat it as a distinct package, not a subfolder of the frontend build.

Commands below must be run from the correct directory (`.` for the frontend, `Tycodes-brain/` for the API).

## Commands

### Frontend (root)
```bash
npm run dev       # vite dev server
npm run build     # client build + SSR build + prerender -> dist/
npm test          # vitest run (customer map logic + data validation)
npm run typecheck # tsc -b --noEmit
npm run lint      # eslint .
npm run preview   # build then `wrangler dev` against dist/
npm run deploy    # build then `wrangler deploy` (publishes to tycodes.dev)
```
`npm test` runs vitest (unit tests for the customer map logic and data only, in `src/**/*.test.ts`). There are no component or end to end tests.

### Backend (`Tycodes-brain/`)
```bash
cd Tycodes-brain
npx wrangler dev       # local dev
npx wrangler deploy    # deploy the tycodes-auditor worker
```
Secrets (`FIRECRAWL_API_KEY`, `OPENAI_API_KEY`, SMTP vars) are set via `wrangler secret put`, never committed. `Tycodes-brain/README.MD` describes the original design intent (a Python/FastAPI + Firecrawl agent) — the actual implementation is TypeScript/Hono; treat the README as background context, not a spec for the current code.

## Architecture

### Frontend: prerendered React site
- Six prerendered pages (`/`, `/ai-visibility`, `/tech-partner`, `/ai-automation`, `/3d-scroll-shop`, `/portfolio`) plus the client-only `/audit` and `/workflow-map`. Route metadata (title, description) lives in [src/routes.ts](src/routes.ts); JSON-LD in [src/seo.ts](src/seo.ts). Add a page in both, in [src/AppRoutes.tsx](src/AppRoutes.tsx), and in `public/sitemap.xml`.
- `npm run build` runs the client build, an SSR build of [src/entry-server.tsx](src/entry-server.tsx), then [scripts/prerender.mjs](scripts/prerender.mjs), which writes one HTML file per page into `dist/` (Workers serves `foo.html` at `/foo`). [src/main.tsx](src/main.tsx) hydrates only prerendered paths; other paths render client-side (the `html.spa` guard in `index.html` hides the home HTML there).
- Site components live in `src/components/site/` (shared shell, `ServicePage` layout, `blocks.tsx`, `motion.tsx`). `src/components/ui/` holds shadcn primitives only. Animation uses `motion` (`LazyMotion`); reduced motion is handled in `src/index.css` and the `.motion-only` / `.reduced-only` dual renders.
- The 3D scene ([src/components/site/ProductScene.tsx](src/components/site/ProductScene.tsx), three.js) loads by dynamic import and starts on first user interaction. Keep it that way for Lighthouse.
- The home hero workstation (`src/components/site/hero/`) is the exception: on desktop it loads when idle after page load, on touch devices on first interaction. It must stay a dynamic import. Its four stills in `public/hero/` are frames captured from the scene (`showAt(0)` and `showAt(4200)` at 1200x900 and 900x900); recapture them whenever the scene or `screens.ts` changes.
- Style: one accent (`brand` = Tailwind teal, teal-700 `#0F766E`), self-hosted Inter, white space, rectangular buttons. Copy rules: plain language, no em dashes or dash connectors, never promise rankings or results.
- Redirects and cache headers: `public/_redirects`, `public/_headers`.
- Path alias `@/*` maps to `src/*`.

### AI Automation page (`/ai-automation`)
- Long page behind the home section `AutomationSection.tsx` (placed under "What we do") and the header tab. Page: `src/pages/AiAutomation.tsx`; five interactive example visuals in `src/components/site/automation/` (scripted, no network, each labelled as an example). Shared copy in `src/data/automationPage.ts`: the FAQ there is both the visible FAQ and the FAQPage JSON-LD in `src/seo.ts`, so edit it in one place. `BLUEPRINT_PRICE` and `BUILD_PRICE_FROM` are `TODO(owner)` nulls.

### Portfolio (`/portfolio`)
- Tylor's page for job applications, linked only from the footer. Its own dark header and footer, because the site header sells to local businesses. All copy and facts are in `src/data/portfolio.ts`; every claim must be one Tylor can defend (the planning notes are kept out of this public repo, on the local `feature/portfolio-page` branch). `RESUME_URL` points to `public/tylor-clont-resume.pdf`, a public copy with the phone number removed; keep it that way when replacing it.
- The 3D desk (`src/components/site/portfolio/deskScene.ts`) is a dynamic import and shares `hero/laptopModel.ts` with the home hero: a change to the laptop means recapturing the stills in both `public/hero/` and `public/portfolio/desk-*.webp`. The page must stay complete without it (`[data-live]` in `src/index.css`).
- Screenshots in `public/portfolio/` are the real apps running fictional data. Never replace them with real job targets, clients or prospects.

### Customer map (`/workflow-map`)
- Static, no runtime AI or network. Lazy route, client-only, so it adds nothing to the home bundle; the home section (`WorkflowMapSection.tsx`) and the header tab only link to it. UI name is `MAP_NAME` in `src/lib/constants.ts` ("workflow" and "agent" never appear in the UI).
- All content (capabilities, tools, features, business types, stages, prices) lives in `src/data/workflowMap.ts`. Adding a type, a tool, or upgrading a type from basic to full is a data-only change; `src/data/workflowMap.test.ts` validates every link. `TODO(owner)` marks values left `null` on purpose: prices, `PRICE_CHECKED_DATE`, slider defaults, recovery rates, feature notes and takes.
- Pure logic in `src/lib/workflowMap/` (`engine.ts` resolves stages and money, `url.ts` handles shareable URL state and the optional `?platforms=` auditor prefill). Page: `src/pages/WorkflowMapPage.tsx`, parts in `src/components/workflow-map/`.
- No analytics provider exists on the site (only `data-analytics-id` attributes). The booking link is a Google Calendar appointment page that takes no prefill, so nothing is appended to it.

### The Audit tool — frontend/backend contract
This is the most architecturally significant feature: an AI-powered "audit" that scrapes a prospective client's site and generates a pricing/savings proposal.

- The hero form on the home page does a plain GET to `/audit?domain=&platform=`. [src/pages/AuditPage.tsx](src/pages/AuditPage.tsx) calls the deployed `Tycodes-brain` worker directly via `fetch`, using `VITE_API_URL` (falls back to `https://tycodes-auditor.tclont11.workers.dev`) from `.env`/`.env.production`.
- Three API routes, defined in [Tycodes-brain/src/index.ts](Tycodes-brain/src/index.ts):
  - `POST /audit` — full pipeline: scrape (`scraper.ts`, via Firecrawl) → analyze (`analyst.ts`, via OpenAI structured output) → price (`generateAuditPricing`).
  - `POST /calculate` — pricing-only, used by the manual savings calculator (no UI calls it now; `/calculator` redirects to `/audit`) without re-scraping.
  - `POST /claim` — lead capture; sends an email via MailChannels (requires DKIM/SPF on `tycodes.dev`).
- Pricing logic (`generateAuditPricing` in `index.ts`) is the source of truth for tiers/margins: it buckets prospects into one of four `TYCODES_TIERS` by detected/estimated revenue, computes "platform tax" leakage (2% Shopify / 2.9% Wix), and derives a performance-based setup fee (20% of projected annual savings) plus payback period. The `AuditData`/`FlatAuditData` shape must stay in sync between [src/pages/AuditPage.tsx](src/pages/AuditPage.tsx) and `Tycodes-brain/src/index.ts` when changing fields.
- CORS in the worker is locked to `http://localhost:5173` and `https://tycodes.dev` — update `app.use('*', cors({...}))` in `index.ts` if adding another frontend origin.

### Deployment
Both projects deploy independently via Wrangler:
- Frontend: [wrangler.jsonc](wrangler.jsonc) — serves `./dist` as a single-page app at the `tycodes.dev` custom domain.
- Backend: `Tycodes-brain/wrangler.toml` — deploys the `tycodes-auditor` worker (Hono API) on its own subdomain/route.
