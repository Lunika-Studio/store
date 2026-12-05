# Folder Structure

```
pages/                          # Next.js routes (root-level)
  _app.page.tsx                 # Global CSS + default Head + PageLayout
  _document.page.tsx            # HTML shell (lang="id")
  _error.page.tsx
  404.page.tsx
  index.page.tsx                # "/"
  home/                         # internals for "/" (no route file inside)
    _context.tsx
    _components/page-content.tsx
  produk/
    index.page.tsx              # "/produk"
    _context.tsx
    _components/page-content.tsx
    [slug]/                     # dynamic route (planned: product detail)
      index.page.tsx
  p/[slug]/                     # product page: customizer (registry) or default photo view
    index.page.tsx
    _components/page-content.tsx

internals/
  api/
    get.ts                      # Axios transport, alias `api/get`

src/
  components/
    ui/                         # shadcn/ui primitives (button, input, label)
    layout/page-layout.tsx
    catalog/catalog-content.tsx # shared by "/" and "/produk"
    error/not-found.tsx
    molecules/product/          # shared product UI: stage, footer, drawer, photo carousel
    molecules/preview/          # customizers per product slug + registry.ts
  config/
    endpoints.ts                # Environment-level config (API_BASE_URL from API_URL)
  constants/
    endpoints.ts                # API endpoint paths (API_ENDPOINTS)
    url.ts                      # ROUTES
  hooks/
    useCatalog.ts
  services/
    catalog.tsx
  styles/
    main.css                    # Tailwind import, theme tokens, base styles
  types/
    api.d.ts                    # ServiceResult<T>
    catalog.d.ts
  utils/
    catalog.ts, classname.ts, number.ts, product.ts
```

`config/endpoints.ts` (environment base URL) and `constants/endpoints.ts` (per-service paths) are intentionally separate, as in itsukushima.

## Path Aliases

- `@/*` → `src/*`
- `pages/*` → `pages/*`
- `api/*` → `internals/api/*`
