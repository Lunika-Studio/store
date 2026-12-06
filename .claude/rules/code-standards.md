# Code Standards

- TypeScript strict — avoid `any`
- `async/await` over promise chaining
- No nested ternaries — use `if/else` or early returns
- No semicolons, single quotes, 2-space indent
- Readability over cleverness; comments only for non-obvious WHY

## Security

- Only `API_URL` is configured here; no Supabase keys, no database URLs
- No third-party scripts on order pages; the single exception is Cloudflare Turnstile on `/checkout` only (never on `/pesanan/*`)
- Never log or put guest order tokens in query strings or referrers

## Avoid

- App Router (`app/`) files
- API calls inside components
- Global state without a clear cross-page need
- Duplicated logic across pages — extract to `src/utils/` or `src/hooks/`
- Large multi-responsibility files

## AI Instructions

- Reusable → `src/`; page-specific → `pages/<page>/`
- Keep the `.page.tsx` + `_context.tsx` + `_components/` convention
- Run `npm run typecheck` and `npm run build` before reporting done
