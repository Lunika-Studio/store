import type { Filament } from '@/types/product'

// Desain yang dibagikan ikut di tautan produk (`?t=…&f=…`), supaya penerima melihat desain yang sama dan gambar pratinjau tautan
// (WhatsApp dll.) bisa dibuat server dari parameter yang sama. Semua nilai dibersihkan lagi di sisi penerima.
export type DesignQuery = Partial<Record<string, string | string[]>>

export const NAME_MAX_LENGTH = 12
export const CLICKER_MAX_LENGTH = 8

const one = (query: DesignQuery, key: string) => {
  const value = query[key]
  return typeof value === 'string' ? value : undefined
}

export const cleanNameText = (value: string | undefined) => (value ?? '').replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX_LENGTH)
export const cleanClickerText = (value: string | undefined) => (value ?? '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, CLICKER_MAX_LENGTH)

/** Id filament dari tautan bila ada di daftar; selain itu `undefined` (pemanggil memakai bawaannya). */
const filamentId = (query: DesignQuery, key: string, filaments: Filament[]) => {
  const id = one(query, key)
  return id && filaments.some(item => item.id === id) ? id : undefined
}

export interface NameDesign { text?: string; fontKey?: string; bodyId?: string; fontColorId?: string; size?: { length: number; width: number; height: number } }
export interface ClickerDesign { text?: string; keyId?: string; housingId?: string; letterId?: string; /** Kunci karakter (varian Character Keychain). */ character?: string }

// Ukuran name keychain dihitung di browser dari bentuk huruf, jadi ikut di tautan dalam mm bulat (`z=58x17x4`).
const parseSize = (value: string | undefined) => {
  const match = /^(\d{1,3})x(\d{1,3})x(\d{1,2})$/.exec(value ?? '')
  if (!match) return undefined
  const [length, width, height] = match.slice(1).map(Number)
  return length > 0 && width > 0 && height > 0 ? { length, width, height } : undefined
}

export const parseNameDesign = (query: DesignQuery, filaments: Filament[]): NameDesign => ({
  text: cleanNameText(one(query, 't')) || undefined,
  fontKey: one(query, 'f'),
  bodyId: filamentId(query, 'b', filaments),
  fontColorId: filamentId(query, 'c', filaments),
  size: parseSize(one(query, 'z')),
})

export const parseClickerDesign = (query: DesignQuery, filaments: Filament[]): ClickerDesign => ({
  text: cleanClickerText(one(query, 't')) || undefined,
  keyId: filamentId(query, 'k', filaments),
  housingId: filamentId(query, 'h', filaments),
  letterId: filamentId(query, 'l', filaments),
  character: /^[a-z0-9-]{1,24}$/.test(one(query, 'ch') ?? '') ? one(query, 'ch') : undefined,
})

/** Parameter desain tanpa nilai kosong. */
export const compactParams = (params: Record<string, string | undefined>) =>
  Object.fromEntries(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])))

/** Tautan panjang ke halaman produk beserta desain; cadangan bila tautan pendek gagal dibuat. */
export const designUrl = (slug: string, params: Record<string, string>) => {
  const url = new URL(`/p/${encodeURIComponent(slug)}`, window.location.origin)
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value))
  return url.toString()
}

export const sizeParam = (size: { length: number; width: number; height: number } | null) =>
  size ? `${Math.round(size.length)}x${Math.round(size.width)}x${Math.round(size.height)}` : undefined

/** Query pratinjau (hanya kunci desain yang dikenal) untuk tautan gambar og:image. */
const DESIGN_KEYS = ['t', 'f', 'b', 'c', 'z', 'k', 'h', 'l', 'ch']
export const designQueryString = (query: DesignQuery) => {
  const params = new URLSearchParams()
  DESIGN_KEYS.forEach(key => { const value = one(query, key); if (value) params.set(key, value.slice(0, 80)) })
  return params.toString()
}
