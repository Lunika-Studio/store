# Constant Template

## `src/constants/<domain>.ts`

```ts
export const ORDER_STATUS_LABEL = {
  pending_payment: 'Menunggu pembayaran',
  payment_review: 'Cek pembayaran',
  paid: 'Dibayar',
} as const
```

- `as const` objects, SCREAMING_SNAKE_CASE names
- Routes in `src/constants/url.ts`, API paths in `src/constants/endpoints.ts`
