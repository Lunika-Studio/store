# Lunika Store — Agent Rules

Customer storefront for Lunika Studio (3D printing products). Structure follows Bareksa `itsukushima` (Next.js pages router). Detailed rules live in `.claude/rules/`.

## Tech Stack

- Next.js 16 **pages router** (SSR via `getServerSideProps`), React 19, TypeScript strict, Node 24
- Tailwind CSS 4 + local shadcn/ui primitives (`src/components/ui/`)
- Axios through the local `api/get` transport (`internals/api/get.ts`, mirrors candi-prambanan `Get`)
- Prettier (no semicolons, single quotes, 2-space indent)

**No App Router** (`app/` folder), **no React Router**, **no MUI**.

## Folder Structure

```
pages/                          # Next.js routes (root-level, not in src/)
  _app.page.tsx                 # Global CSS, Head defaults, PageLayout
  _document.page.tsx
  _error.page.tsx, 404.page.tsx
  index.page.tsx                # "/" → uses pages/home/_context + _components
  home/                         # Not a route (no .page.tsx): home page internals
    _context.tsx
    _components/page-content.tsx
  produk/
    index.page.tsx              # "/produk"
    _context.tsx
    _components/page-content.tsx
internals/
  api/get.ts                    # HTTP transport, imported as `api/get`
src/
  components/
    ui/                         # shadcn/ui primitives
    layout/                     # PageLayout
    catalog/, error/            # Reusable feature components
  config/endpoints.ts           # Environment-level config (API_BASE_URL)
  constants/                    # endpoints.ts (API paths), url.ts (ROUTES)
  hooks/                        # Reusable hooks (useCatalog)
  services/                     # One file per domain (catalog.tsx)
  styles/main.css               # Tailwind import, theme tokens, base styles
  types/                        # *.d.ts
  utils/                        # Pure helpers (catalog, number, product, classname)
```

## Page Convention

- Route files end in **`.page.tsx`** (`pageExtensions` in `next.config.ts`), so `_context.tsx` and `_components/` can live next to the route without becoming URLs.
- Each page folder: `index.page.tsx` + `_context.tsx` + `_components/page-content.tsx`.
- `index.page.tsx`: `Head` meta + `getServerSideProps` + `PageContextProvider`.
- Export `usePageContext` (named) and the provider (default) from `_context.tsx`.
- Page-specific logic stays in the page folder; move to `src/` only when reused.

## Core Rules

- **shadcn/ui first:** use shadcn/ui for every component; build custom ones only when shadcn has no equivalent. See `.claude/rules/conventions.md`.
- No global AppContext; state is page-level. `_app.page.tsx` holds layout + global CSS only.
- Services own all HTTP calls via `Get` from `api/get`; return `{ status, data, message }` and never throw to the page.
- Components never call services directly — consume via `getServerSideProps`, `_context.tsx`, or hooks.
- No database passwords or Supabase privileged keys here. The store talks only to the Lunika API (`API_URL`).
- Indonesian customer copy, integer IDR. No fabricated products, prices, bank details, reviews, or metrics.
- Every data view has loading, error, and empty states.
- Mobile-first, max width 700px centered on desktop. Read `docs/DESIGN.md` before UI changes (antislop "During" mode).
- No third-party scripts on order pages. Never leak guest order tokens through referrers or URLs (`Referrer-Policy: no-referrer` is set).
- Default export for components/providers/pages; named export for hooks, utils, services, types.
- No nested ternaries, no `any`, `async/await`, Tailwind only.

## Environment Variables

| Variable  | Purpose                                 |
| --------- | --------------------------------------- |
| `API_URL` | Lunika API base URL (server-side only)  |
| `MAINTENANCE_MODE` | Server-only; true shows Coming Soon on home, false/unset shows catalog |

## Path Aliases

`@/*` → `src/*`, `pages/*` → `pages/*`, `api/*` → `internals/api/*`

## Verify

Run `npm run typecheck` and `npm run build`. Report browser checks in `docs/VERIFICATION.md` and state honestly which commerce features are unfinished.

## Skills & Commands

- `.claude/skills/page`, `.claude/skills/api-service`, `.claude/skills/commit`, `.claude/skills/merge-request`
- `.claude/commands/new-page.md`, `.claude/commands/new-service.md`
- Agents: `bug-hunter`, `frontend-reviewer`, `refactorer`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
