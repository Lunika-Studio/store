# Lunika Store

Standalone Next.js application with Tailwind CSS 4 and shadcn/ui, with its own Git repository and Vercel project. No parent/sibling files are required.

Git origin: https://github.com/Lunika-Studio/store.

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Set API_URL to the Fastify API URL (local default: http://127.0.0.1:4000).

Checks: `npm run typecheck` and `npm run build`.

## Vercel

Import this folder's repository into a separate Vercel project. Root Directory: `.`; Framework: Next.js; install: `npm ci`; build: `npm run build`; Node: 24.x. No external files are required.

Set API_URL to the deployed API HTTPS origin. Server functions use Singapore near Supabase/API. Do not put database credentials or Supabase secret keys here.

Current UI includes the catalog shell, search, categories, pagination, and loading/error/empty states. Product details, 3D, cart, and checkout remain to be implemented. Pages remain noindex until launch.

Design: docs/DESIGN.md. UI components live in src/components/ui; Tailwind theme tokens live in src/styles/main.css. Add components with `npx shadcn@latest add <component>`. Production builds explicitly use Next.js Webpack; this avoids Turbopack's PostCSS subprocess port binding restriction in the local agent environment.

HTTP response types: src/types/*.d.ts. Structure and agent rules follow Bareksa itsukushima (pages router, `.page.tsx` routes); see CLAUDE.md and .claude/. The separately deployed API owns the runtime contract; coordinate changes over HTTP contracts without filesystem dependencies.
