# Type Template

## `src/types/<domain>.d.ts`

```ts
export interface Product {
  id: string
  name: string
  priceIdr: number
  status: 'draft' | 'published'
}

export interface ProductInput {
  name: string
  priceIdr: number
}
```

- Mirror the API contract in `../api/src/contracts` (copy shapes, no filesystem imports across repos)
- Money is integer IDR (`number`, never float math)
