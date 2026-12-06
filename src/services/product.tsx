import axios from 'axios'
import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { Product, ProductAvailability, ProductCustomization, ProductPhoto } from '@/types/product'

interface ProductResponse {
  slug: string
  name: string
  seoTitle: string
  description: string
  price: number
  availability: ProductAvailability
  productionDays: number
  hasCustomization: boolean
  customization: ProductCustomization | null
  photos: ProductPhoto[]
}

const toProduct = (data: ProductResponse): Product => ({
  slug: data.slug,
  name: data.name,
  ...(data.seoTitle ? { seoTitle: data.seoTitle } : {}),
  description: data.description,
  price: data.price,
  availability: data.availability,
  productionDays: data.productionDays,
  hasCustomization: data.hasCustomization,
  ...(data.customization ? { customization: data.customization } : {}),
  photos: data.photos,
})

// Mengembalikan `data: null` dengan `status: true` bila produk tidak ada (halaman 404), dan `status: false` bila gagal dimuat.
export const getProduct = async (slug: string): Promise<ServiceResult<Product>> => {
  try {
    const data = await Get<ProductResponse>({ endpoint: API_ENDPOINTS.PRODUCT(slug) })
    return { status: true, data: toProduct(data), message: '' }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return { status: true, data: null, message: '' }
    return { status: false, data: null, message: 'Coba muat ulang beberapa saat lagi untuk melihat produk ini.' }
  }
}
