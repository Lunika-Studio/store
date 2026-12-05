import type { CatalogFilters } from '@/types/catalog'
import { ROUTES } from '@/constants/url'

export const normalizeCatalogFilters = (query: Record<string, string | string[] | undefined>): CatalogFilters => {
  const search = typeof query.search === 'string' ? query.search.slice(0, 100) : ''
  let category = ''
  if (typeof query.category === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(query.category)) category = query.category
  let page = 1
  if (typeof query.page === 'string' && /^\d+$/.test(query.page)) page = Math.max(1, Math.min(1000, Number(query.page)))
  return { search, category, page }
}

export const catalogHref = (filters: CatalogFilters): string => {
  const query = new URLSearchParams({ search: filters.search, page: String(filters.page) })
  if (filters.category) query.set('category', filters.category)
  return `${ROUTES.PRODUCTS}?${query}`
}
