import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { ShopSettings } from '@/types/shop'

export const getShopSettings = async (): Promise<ServiceResult<ShopSettings>> => {
  try {
    const data = await Get<ShopSettings>({ endpoint: API_ENDPOINTS.CHECKOUT_SETTINGS })
    return { status: true, data, message: '' }
  } catch {
    return { status: false, data: null, message: 'Pengaturan toko belum bisa dimuat.' }
  }
}
