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
  └── service (src/services/*.tsx)  ── Get (api/get) ──► Lunika API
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

## Product pages and customizers

`/p/[slug]` (`pages/p/[slug]/`) renders every product. `getServerSideProps` loads the product through `src/services/product.tsx`, which calls `GET /v1/products/:slug` on the API (price, `seoTitle`, `hasCustomization`, `customization`, photos). API 404 → page 404; other failures → error. The `Product` shape is in `src/types/product.d.ts`.

The page chooses the view:

1. `product.hasCustomization` is true **and** the slug is listed in `src/components/molecules/preview/mapping.ts` (`{ slug, preview }`) → the customizer component registered under that `preview` key in `registry.ts` (e.g. the 3D preview).
2. Otherwise → `DefaultProductView` (photo carousel, info, price, add to cart).

H1 and description are rendered server-side for SEO in both cases.

Add a customizable product:

- Create `src/components/molecules/preview/<slug>/` with a default export `ComponentType<CustomizerProps>` (`{ product }`). It owns its own state, options, price estimate, and cart item.
- Register it in `registry.ts` under its preview name (use `next/dynamic` with `ssr: false` for WebGL), then add `{ slug, preview }` to `mapping.ts`.
- Product slug renamed? Only edit `slug` in its `mapping.ts` row; the preview name and component stay untouched.
- Reuse the shared building blocks in `src/components/molecules/product/` (`ProductStage`, `ProductFooter`, `ProductDrawer`, `PhotoCarousel`) and `useStageVars` so layout, icons, drawers, and footer stay consistent.
- Pricing config comes from the product (`price`, `customization`), never hard-coded in the component. Prices computed in the browser are estimates; the server must recompute at checkout.

