import type { CheckoutAddress } from '@/types/shipping'

const SELECTION_KEY = 'lunika-checkout-v1'
const ADDRESS_KEY = 'lunika-address-v1'

const read = (storage: () => Storage, key: string): unknown => {
  try {
    const raw = storage().getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
const write = (storage: () => Storage, key: string, value: unknown): boolean => {
  try {
    storage().setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** Id barang keranjang yang dipilih untuk checkout; disimpan per tab (hilang saat tab ditutup). */
export const readCheckoutSelection = (): string[] => {
  const value = read(() => window.sessionStorage, SELECTION_KEY)
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
}
export const saveCheckoutSelection = (ids: string[]) => write(() => window.sessionStorage, SELECTION_KEY, ids)

const isAddress = (value: unknown): value is CheckoutAddress => {
  if (!value || typeof value !== 'object') return false
  const address = value as Record<string, unknown>
  const destination = address.destination as Record<string, unknown> | undefined
  return typeof address.name === 'string' && typeof address.whatsapp === 'string' && typeof address.email === 'string' && typeof address.street === 'string'
    && Boolean(destination) && Number.isInteger(destination?.id) && typeof destination?.label === 'string'
}

/** Alamat terakhir yang disimpan di perangkat ini (belum terikat ke akun). */
export const readSavedAddress = (): CheckoutAddress | null => {
  const value = read(() => window.localStorage, ADDRESS_KEY)
  return isAddress(value) ? value : null
}
export const saveAddress = (address: CheckoutAddress) => write(() => window.localStorage, ADDRESS_KEY, address)
/** Menghapus alamat yang tersimpan di perangkat ini (berguna di perangkat bersama). Mengembalikan false bila penyimpanan tidak bisa diakses. */
export const clearSavedAddress = (): boolean => {
  try {
    window.localStorage.removeItem(ADDRESS_KEY)
    return true
  } catch {
    return false
  }
}
