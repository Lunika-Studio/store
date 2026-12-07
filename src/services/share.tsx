import axios from 'axios'
import Get from 'api/get'
import { API_ENDPOINTS } from '@/constants/endpoints'
import type { ServiceResult } from '@/types/api'
import type { SharedDesign } from '@/types/share'

// Dipanggil dari browser lewat perantara Next.js (/api/share), karena API_URL hanya ada di server.
export const createSharedDesign = async (body: { productSlug: string; design: Record<string, string>; image?: string }): Promise<ServiceResult<{ id: string }>> => {
  try {
    const response = await fetch('/api/share', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json() as { id?: string; error?: { message?: string } }
    if (!response.ok || typeof data.id !== 'string') return { status: false, data: null, message: data.error?.message || 'Tautan belum bisa dibuat. Coba lagi.' }
    return { status: true, data: { id: data.id }, message: '' }
  } catch {
    return { status: false, data: null, message: 'Tautan belum bisa dibuat. Coba lagi.' }
  }
}

// Dipanggil di server (halaman /d/[id] dan gambar og). `data: null` dengan `status: true` bila desain tidak ada.
export const getSharedDesign = async (id: string): Promise<ServiceResult<SharedDesign>> => {
  try {
    const data = await Get<SharedDesign>({ endpoint: API_ENDPOINTS.SHARED_DESIGN(id) })
    return { status: true, data, message: '' }
  } catch (error) {
    if (axios.isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0)) return { status: true, data: null, message: '' }
    return { status: false, data: null, message: 'Coba muat ulang beberapa saat lagi.' }
  }
}
