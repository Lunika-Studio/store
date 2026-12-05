# Util Template

## `src/utils/<domain>.ts`

```ts
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

export const formatIdr = (value: number): string => idr.format(value)
```

- Pure functions, named exports, no side effects
