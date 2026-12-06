import type { CartItem } from '@/types/cart'

const STORAGE_KEY = 'lunika-cart-v1'
const MAX_QUANTITY = 99
const EMPTY: CartItem[] = []

let cachedRaw: string | null = null
let cachedItems: CartItem[] = EMPTY
const listeners = new Set<() => void>()

const isCartItem = (value: unknown): value is CartItem => {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return typeof item.id === 'string' && typeof item.productSlug === 'string' && typeof item.name === 'string'
    && typeof item.summary === 'string' && Array.isArray(item.options)
    && Number.isInteger(item.unitPrice) && Number.isInteger(item.quantity) && typeof item.addedAt === 'string'
}

const readRaw = (): string | null => {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

// Snapshot harus stabil antar pemanggilan selama isi penyimpanan tidak berubah (syarat useSyncExternalStore).
export const getCartSnapshot = (): CartItem[] => {
  const raw = readRaw()
  if (raw === cachedRaw) return cachedItems
  cachedRaw = raw
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cachedItems = Array.isArray(parsed) ? parsed.filter(isCartItem) : EMPTY
  } catch {
    cachedItems = EMPTY
  }
  return cachedItems
}

export const getServerCartSnapshot = (): CartItem[] => EMPTY

export const subscribeCart = (listener: () => void) => {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const write = (items: CartItem[]): boolean => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    return false
  }
  listeners.forEach(listener => listener())
  return true
}

export const addCartItem = (item: Omit<CartItem, 'id' | 'addedAt' | 'quantity'>): boolean => {
  const items = getCartSnapshot()
  const next = { ...item, id: crypto.randomUUID(), quantity: 1, addedAt: new Date().toISOString() }
  if (write([...items, next])) return true
  // Bila thumbnail memenuhi kuota perangkat, barang tetap bisa ditambahkan memakai foto produk.
  if (next.previewImage) return write([...items, { ...next, previewImage: undefined }])
  return false
}

export const updateCartQuantity = (id: string, quantity: number): boolean => {
  const next = Math.min(Math.max(Math.trunc(quantity), 1), MAX_QUANTITY)
  return write(getCartSnapshot().map(item => item.id === id ? { ...item, quantity: next } : item))
}

export const removeCartItem = (id: string): boolean => write(getCartSnapshot().filter(item => item.id !== id))
export const removeCartItems = (ids: string[]): boolean => write(getCartSnapshot().filter(item => !ids.includes(item.id)))

export const cartCount = (items: CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0)
export const cartTotal = (items: CartItem[]) => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
export const CART_MAX_QUANTITY = MAX_QUANTITY
