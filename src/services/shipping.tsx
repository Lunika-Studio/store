import type { ServiceResult } from '@/types/api'
import type { ShippingDestination, ShippingRates } from '@/types/shipping'

const FALLBACK = 'Ongkir belum bisa dihitung sekarang. Coba lagi sebentar.'

// Dipanggil dari browser ke perantara Next.js (`pages/api/shipping`), bukan langsung ke API Lunika (URL-nya hanya dikenal server).
async function request<T>(url: string, init?: RequestInit, signal?: AbortSignal): Promise<ServiceResult<T>> {
  try {
    const response = await fetch(url, { ...init, signal, headers: { Accept: 'application/json', ...init?.headers } })
    const body: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      const message = (body as { error?: { message?: unknown } } | null)?.error?.message
      return { status: false, data: null, message: typeof message === 'string' ? message : FALLBACK }
    }
    return { status: true, data: body as T, message: '' }
  } catch {
    return { status: false, data: null, message: FALLBACK }
  }
}

export const searchDestinations = async (search: string, signal?: AbortSignal): Promise<ServiceResult<ShippingDestination[]>> => {
  const result = await request<{ destinations: ShippingDestination[] }>(`/api/shipping/destinations?${new URLSearchParams({ search })}`, undefined, signal)
  return { ...result, data: result.data?.destinations ?? null }
}

export const getShippingRates = (destinationId: number, items: { slug: string; quantity: number }[], signal?: AbortSignal) =>
  request<ShippingRates>('/api/shipping/rates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ destinationId, items }) }, signal)
