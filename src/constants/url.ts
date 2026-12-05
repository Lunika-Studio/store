export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/produk',
  CART: '/keranjang',
  PRODUCT: (slug: string) => `/p/${encodeURIComponent(slug)}`,
} as const
