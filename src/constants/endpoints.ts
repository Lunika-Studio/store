export const API_ENDPOINTS = {
  CATALOG: '/v1/catalog',
  CHECKOUT_SETTINGS: '/v1/checkout-settings',
  FILAMENTS: '/v1/filaments',
  SHIPPING_DESTINATIONS: '/v1/shipping/destinations',
  SHIPPING_RATES: '/v1/shipping/rates',
  SHARED_DESIGN: (id: string) => `/v1/shared-designs/${encodeURIComponent(id)}`,
  PRODUCT: (slug: string) => `/v1/products/${encodeURIComponent(slug)}`,
} as const
