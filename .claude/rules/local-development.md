# Local Development

1. `nvm use` (Node 24), `npm install`
2. Copy `.env.example` → `.env.local` (`API_URL=http://127.0.0.1:4000`)
3. Start the API in `../api` (`npm run dev`)
4. `npm run dev` → http://localhost:3000 (`/`, `/produk`)

If `npm run typecheck` reports errors under `.next/types` referencing `app/…`, the cache is from the old App Router build: delete `.next/` and rerun.

Without a running API the catalog shows its error state — that is expected, not a bug.
