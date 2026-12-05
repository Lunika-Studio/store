import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { CatalogFilters, CatalogPageProps, CatalogResponse } from '@/types/catalog'
import { normalizeCatalogFilters } from '@/utils/catalog'

const endpoints = { list: API_ENDPOINTS.CATALOG }

export const getCatalog = async (filters: CatalogFilters): Promise<ServiceResult<CatalogResponse>> => {
  try {
    const params: Record<string, string | number> = { search: filters.search, page: filters.page }
    if (filters.category) params.category = filters.category
    const data = await Get<CatalogResponse>({ endpoint: endpoints.list, params })
    return { status: true, data, message: '' }
  } catch {
    return { status: false, data: null, message: 'Coba muat ulang beberapa saat lagi untuk melihat produk Lulika.' }
  }
}

export const getCatalogPageProps = async (query: Record<string, string | string[] | undefined>): Promise<CatalogPageProps> => {
  const filters = normalizeCatalogFilters(query)
  const result = await getCatalog(filters)
  return { catalog: result.data, error: result.message, filters }
}
