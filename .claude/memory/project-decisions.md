# Project Decisions

## Template

```
### [Decision Title]
- **Date:** YYYY-MM-DD
- **Status:** accepted | superseded | deprecated
- **Decision:**
- **Why:**
- **Alternatives rejected:**
- **Applies to:**
```

## Decisions

### Pages Router, following Bareksa `itsukushima`
- **Date:** 2026-12-05
- **Status:** accepted
- **Decision:** Use `pages/` with `_context.tsx` + `_components/`, `src/services`, `src/config`, `src/constants`
- **Why:** Owner wants Lulika to match Bareksa Next.js projects
- **Alternatives rejected:** App Router (`app/`)
- **Applies to:** whole project

### `.page.tsx` route suffix
- **Date:** 2026-12-05
- **Status:** accepted
- **Decision:** `pageExtensions: ['page.tsx', 'page.ts']`
- **Why:** Lets `_context.tsx` and `_components/` sit inside route folders without becoming URLs (itsukushima relies on its own setup for this)
- **Applies to:** `pages/`

### Local `api/get` transport
- **Date:** 2026-12-05
- **Status:** accepted
- **Decision:** `internals/api/get.ts`, aliased `api/*`, mirrors candi-prambanan `Get`
- **Why:** Keep the itsukushima import style without the internal Bareksa package
- **Applies to:** `src/services/`

### Tailwind 4 + shadcn/ui instead of Biome
- **Date:** 2026-12-05
- **Status:** accepted
- **Decision:** Local shadcn/ui primitives
- **Why:** Biome is internal to Bareksa
- **Applies to:** `src/components/ui/`

### Services never throw
- **Date:** 2026-12-05
- **Status:** accepted
- **Decision:** Return `{ status, data, message }` with an Indonesian user-facing message
- **Why:** SSR pages must render an honest error state instead of a 500
- **Applies to:** `src/services/`
