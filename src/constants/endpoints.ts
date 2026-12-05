export const API_ENDPOINTS = {
  CATALOG: '/v1/catalog',
  FILAMENTS: '/v1/filaments',
  PRODUCT: (slug: string) => `/v1/products/${encodeURIComponent(slug)}`,
} as const
