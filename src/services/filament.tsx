import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { Filament } from '@/types/product'

export const getFilaments = async (): Promise<ServiceResult<Filament[]>> => {
  try {
    const data = await Get<{ filaments: Filament[] }>({ endpoint: API_ENDPOINTS.FILAMENTS })
    return { status: true, data: data.filaments, message: '' }
  } catch {
    return { status: false, data: null, message: 'Coba muat ulang beberapa saat lagi untuk melihat pilihan warna.' }
  }
}
