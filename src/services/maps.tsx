import type { ServiceResult } from '@/types/api'
import type { MapPlace } from '@/types/maps'

const FALLBACK = 'Pencarian tempat belum tersedia. Coba lagi atau tandai langsung di peta.'

export const searchMapPlaces = async (search: string, signal: AbortSignal): Promise<ServiceResult<MapPlace[]>> => {
  try {
    const response = await fetch('/api/maps/search', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ search }),
      signal,
    })
    const body = await response.json() as { places?: MapPlace[]; error?: { message?: string } }
    if (!response.ok || !Array.isArray(body.places)) {
      return { status: false, data: null, message: body.error?.message || FALLBACK }
    }
    return { status: true, data: body.places, message: '' }
  } catch {
    return { status: false, data: null, message: FALLBACK }
  }
}
