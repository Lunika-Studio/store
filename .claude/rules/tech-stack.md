# Tech Stack

- Next.js 16, **pages router** (SSR via `getServerSideProps`); production build uses Webpack (`next build --webpack`)
- React 19, TypeScript 5 (strict), Node 24
- Tailwind CSS 4 (`@tailwindcss/postcss`) + local shadcn/ui (`components.json`)
- Radix UI, `class-variance-authority`, `clsx`, `tailwind-merge`
- Axios 1.x, wrapped by `internals/api/get.ts` (`import Get from 'api/get'`)
- Prettier (no semicolons, single quotes, 2-space indent)

**No App Router**, **no React Router**, **no MUI**, **no Biome** (Bareksa internal) — use Tailwind + shadcn/ui.
