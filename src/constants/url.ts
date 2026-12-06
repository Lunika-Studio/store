export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/produk',
  CART: '/keranjang',
  CHECKOUT: '/checkout',
  PRODUCT: (slug: string) => `/p/${encodeURIComponent(slug)}`,
} as const
