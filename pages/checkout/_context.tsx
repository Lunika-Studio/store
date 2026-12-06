import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { useCart } from '@/hooks/useCart'
import { getShippingRates } from '@/services/shipping'
import type { CartItem } from '@/types/cart'
import type { CheckoutAddress, GeoPoint, ShippingRate, ShippingRates } from '@/types/shipping'
import { cartCount, cartTotal } from '@/utils/cart'
import { readCheckoutSelection, readSavedAddress, saveAddress as persistAddress } from '@/utils/checkout'
import { rateKey } from '@/utils/shipping'

type RatesState =
  | { status: 'idle'; data: null; message: '' }
  | { status: 'loading'; data: null; message: '' }
  | { status: 'ready'; data: ShippingRates; message: '' }
  | { status: 'error'; data: null; message: string }

interface CheckoutContextValue {
  hydrated: boolean
  items: CartItem[]
  count: number
  subtotal: number
  address: CheckoutAddress | null
  editingAddress: boolean
  saveAddress: (address: CheckoutAddress) => void
  editAddress: () => void
  cancelEditAddress: () => void
  setLocation: (point: GeoPoint) => void
  rates: RatesState
  retryRates: () => void
  selectedRate: ShippingRate | null
  selectRate: (key: string) => void
  shipping: number | null
  total: number
  canOrder: boolean
  placeOrder: () => void
}

const PageContext = createContext<CheckoutContextValue | null>(null)

const PageContextProvider = ({ children }: { children: ReactNode }) => {
  const cart = useCart()
  const [hydrated, setHydrated] = useState(false)
  const [selection, setSelection] = useState<string[]>([])
  const [address, setAddress] = useState<CheckoutAddress | null>(null)
  const [editingAddress, setEditingAddress] = useState(true)
  const [rates, setRates] = useState<RatesState>({ status: 'idle', data: null, message: '' })
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  // Pilihan dari halaman keranjang dan alamat terakhir dibaca setelah hidrasi (penyimpanan hanya ada di browser).
  useEffect(() => {
    setSelection(readCheckoutSelection())
    const saved = readSavedAddress()
    setAddress(saved)
    setEditingAddress(saved === null)
    setHydrated(true)
  }, [])

  const items = useMemo(() => cart.filter(item => selection.includes(item.id)), [cart, selection])
  const count = cartCount(items)
  const subtotal = cartTotal(items)
  // Berat dihitung server dari produk; yang dikirim hanya slug dan jumlah.
  const payload = useMemo(() => {
    const bySlug = new Map<string, number>()
    for (const item of items) bySlug.set(item.productSlug, (bySlug.get(item.productSlug) ?? 0) + item.quantity)
    return [...bySlug].map(([slug, quantity]) => ({ slug, quantity })).sort((a, b) => a.slug.localeCompare(b.slug))
  }, [items])
  const payloadKey = JSON.stringify(payload)
  const destinationId = address?.destination.id ?? null

  useEffect(() => {
    if (!hydrated || destinationId === null || payload.length === 0) {
      setRates({ status: 'idle', data: null, message: '' })
      return
    }
    const controller = new AbortController()
    setRates({ status: 'loading', data: null, message: '' })
    void getShippingRates(destinationId, payload, controller.signal).then(result => {
      if (controller.signal.aborted) return
      if (!result.status || !result.data) {
        setRates({ status: 'error', data: null, message: result.message })
        return
      }
      const data = result.data
      setRates({ status: 'ready', data, message: '' })
      // Pilihan sebelumnya dipertahankan bila masih ada; selain itu yang termurah (daftar sudah terurut harga).
      setSelectedKey(current => current && data.rates.some(rate => rateKey(rate) === current) ? current : data.rates[0] ? rateKey(data.rates[0]) : null)
    })
    return () => controller.abort()
    // payloadKey mewakili isi payload; payload sendiri berubah identitas tiap render keranjang.
  }, [hydrated, destinationId, payloadKey, attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  const selectedRate = rates.status === 'ready' ? rates.data.rates.find(rate => rateKey(rate) === selectedKey) ?? null : null
  const shipping = selectedRate ? selectedRate.price : null
  const total = subtotal + (shipping ?? 0)
  const canOrder = items.length > 0 && address !== null && !editingAddress && selectedRate !== null

  const saveAddress = useCallback((next: CheckoutAddress) => {
    if (!persistAddress(next)) toast.error('Alamat belum bisa disimpan di perangkat ini. Periksa pengaturan penyimpanan browser.')
    setAddress(next)
    setEditingAddress(false)
  }, [])
  const editAddress = useCallback(() => setEditingAddress(true), [])
  const cancelEditAddress = useCallback(() => setEditingAddress(false), [])
  const setLocation = useCallback((point: GeoPoint) => {
    setAddress(current => {
      if (!current) return current
      const next = { ...current, location: point }
      persistAddress(next)
      return next
    })
  }, [])
  const retryRates = useCallback(() => setAttempt(value => value + 1), [])
  const selectRate = useCallback((key: string) => setSelectedKey(key), [])
  const placeOrder = useCallback(() => toast.info('Pembuatan pesanan belum tersedia. Alamat dan ongkir sudah tersimpan di perangkat ini.'), [])

  return <PageContext.Provider value={{
    hydrated, items, count, subtotal, address, editingAddress, saveAddress, editAddress, cancelEditAddress, setLocation,
    rates, retryRates, selectedRate, selectRate, shipping, total, canOrder, placeOrder,
  }}>{children}</PageContext.Provider>
}

export const usePageContext = () => {
  const context = useContext(PageContext)
  if (!context) throw new Error('usePageContext requires the checkout provider')
  return context
}

export default PageContextProvider
