---
name: api-service
description: Pattern for creating or extending storefront service files in src/services/. Use when adding calls to the Lunika API.
---

# API Service Skill

## File location

`src/services/<domain>.tsx`. Endpoint paths in `src/constants/endpoints.ts`, types in `src/types/<domain>.d.ts`.

## Pattern

```ts
/* PLOP_INJECT_IMPORT */
import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { Product } from '@/types/product'

interface ProductParams {
  slug: string
}

const endpoints = {
  detail: API_ENDPOINTS.PRODUCT_DETAIL,
}

export const getProduct = async ({ slug }: ProductParams): Promise<ServiceResult<Product>> => {
  try {
    const data = await Get<Product>({ endpoint: `${endpoints.detail}/${encodeURIComponent(slug)}` })
    return { status: true, data, message: '' }
  } catch {
    return { status: false, data: null, message: 'Produk belum bisa dimuat. Coba lagi beberapa saat lagi.' }
  }
}

/* PLOP_INJECT_FUNCTION */
```

## Rules

- Always return `{ status, data, message }`; never throw to pages
- Use `Get` from `api/get`; no raw axios, no inline base URLs
- Group endpoints in the `endpoints` object
- Typed param interfaces at the top
- Named exports only
- Consume from `getServerSideProps`, `_context.tsx`, or hooks — never from presentational components
- If a POST transport is needed, add `internals/api/post.ts` mirroring `get.ts`
