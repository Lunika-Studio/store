# Architecture

## State Management

No global AppContext. Each page owns its `_context.tsx`.

| Context               | Location                      | Scope                  |
| --------------------- | ----------------------------- | ---------------------- |
| `PageContextProvider` | `pages/<page>/_context.tsx`   | Page                   |
| `PageLayout`          | `pages/_app.page.tsx`         | App-wide layout only   |

Cart state (planned) is the first candidate for cross-page state — discuss before adding a provider to `_app.page.tsx`.

## Data Flow

```
getServerSideProps (index.page.tsx)
  └── service (src/services/*.tsx)  ── Get (api/get) ──► Lulika API
        └── props { data, error, filters }
              └── PageContextProvider (_context.tsx, may use hooks)
                    └── PageContent (_components/page-content.tsx)
```

- Catalog pages set `Cache-Control: private, no-store` (prices/stock can change).
- Filters come from the query string and are normalized in `src/utils/`.
- Client-side navigation (search, pagination) uses `router.push` with `catalogHref()`-style helpers.

## API Layer

### Transport: `internals/api/get.ts`

`Get<T>({ endpoint, params })` → axios instance with `API_BASE_URL`, 6s timeout. Returns response data or throws. Only services import it.

### Services: `src/services/*.tsx`

One file per domain. Return `{ status: boolean, data: T | null, message: string }` and **never throw** to callers.

```ts
export const getCatalog = async (filters: CatalogFilters): Promise<ServiceResult<CatalogResponse>> => {
  try {
    const data = await Get<CatalogResponse>({ endpoint: endpoints.list, params })
    return { status: true, data, message: '' }
  } catch {
    return { status: false, data: null, message: 'Coba muat ulang beberapa saat lagi …' }
  }
}
```

The message is Indonesian, user-facing, and never exposes internal errors.

## Routing

- Next.js pages router; route files end in `.page.tsx`
- Dynamic segments use bracket folders (`produk/[slug]/index.page.tsx`)
- Guest order pages (planned) must never put the order token in a URL that can leak (use path + `no-referrer`, avoid third-party scripts)
