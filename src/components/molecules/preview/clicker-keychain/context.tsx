import { useRouter } from 'next/router'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ROUTES } from '@/constants/url'
import { usePreviewSnapshot } from '@/hooks/usePreviewSnapshot'
import type { PreviewCaptureRef } from '@/types/preview'
import type { Filament, Product } from '@/types/product'
import { addCartItem } from '@/utils/cart'
import type { ShareDraft } from '@/types/share'
import { CLICKER_MAX_LENGTH, compactParams, parseClickerDesign } from '@/utils/share-design'
import { filamentLabel, pickDefaultFilament } from '../shared/filaments'
import type { ViewerStatus } from './clicker-viewer'
import { clickerPrice } from './utils/pricing'

export const MAX_LENGTH = CLICKER_MAX_LENGTH
export type OptionTab = 'text' | 'color' | 'info'
export type ViewMode = 'custom' | 'photos'

/** Nama filament yang jadi pilihan awal bila ada; selain itu filament pertama/kedua dari daftar. */
const DEFAULT_KEY = 'Pink'
const DEFAULT_LETTER = 'Putih'
export { filamentLabel }
export const CHAR_PATTERN = /^[A-Za-z0-9]$/

interface ClickerContextValue {
  captureRef: PreviewCaptureRef
  product: Product
  filaments: Filament[]
  text: string
  keyFilament: Filament
  housingFilament: Filament
  letterFilament: Filament
  keyColor: string
  housingColor: string
  letterColor: string
  status: ViewerStatus
  activeTab: OptionTab | null
  mode: ViewMode
  price: number
  closeDrawer: () => void
  toggleMode: () => void
  setStatus: (status: ViewerStatus) => void
  setKeyColor: (filamentId: string) => void
  setHousingColor: (filamentId: string) => void
  setLetterColor: (filamentId: string) => void
  typeChar: (char: string) => void
  deleteChar: () => void
  toggleTab: (tab: OptionTab) => void
  handleCta: () => void
  getShareDraft: () => ShareDraft
}

const ClickerContext = createContext<ClickerContextValue | null>(null)

const ClickerProvider = ({ product, filaments, design, children }: { product: Product; filaments: Filament[]; design?: Record<string, string>; children: ReactNode }) => {
  const router = useRouter()
  // Tautan yang dibagikan membawa desain di query (`?t=…`); selain itu mulai dari desain bawaan.
  const [shared] = useState(() => parseClickerDesign(design ?? router.query, filaments))
  const [text, setText] = useState(shared.text ?? 'LUNIKA')
  const [keyId, setKeyColor] = useState(() => shared.keyId ?? pickDefaultFilament(filaments, DEFAULT_KEY, 0))
  const [housingId, setHousingColor] = useState(() => shared.housingId ?? pickDefaultFilament(filaments, DEFAULT_KEY, 0))
  const [letterId, setLetterColor] = useState(() => shared.letterId ?? pickDefaultFilament(filaments, DEFAULT_LETTER, 1))
  const byId = useCallback((id: string) => filaments.find(item => item.id === id) ?? filaments[0], [filaments])
  const keyFilament = byId(keyId)
  const housingFilament = byId(housingId)
  const letterFilament = byId(letterId)
  const [status, setStatus] = useState<ViewerStatus>('loading')
  const [activeTab, setActiveTab] = useState<OptionTab | null>(null)
  const [mode, setMode] = useState<ViewMode>('custom')
  const { captureRef, rememberPreview, getPreviewImage, getShareImage } = usePreviewSnapshot()
  const price = useMemo(() => clickerPrice(product, text.length), [product, text.length])

  // Teks hanya berubah lewat dua fungsi ini (papan ketik di drawer atau papan ketik fisik), jadi selalu A–Z/0–9 dan maksimal MAX_LENGTH.
  const typeChar = useCallback((char: string) => {
    if (CHAR_PATTERN.test(char)) setText(current => current.length < MAX_LENGTH ? current + char.toUpperCase() : current)
  }, [])
  const deleteChar = useCallback(() => setText(current => current.slice(0, -1)), [])
  const toggleTab = useCallback((tab: OptionTab) => setActiveTab(current => current === tab ? null : tab), [])
  const closeDrawer = useCallback(() => setActiveTab(null), [])
  const toggleMode = useCallback(() => {
    if (mode === 'custom') rememberPreview()
    setMode(mode === 'custom' ? 'photos' : 'custom')
  }, [mode, rememberPreview])

  const handleCta = useCallback(() => {
    if (text.length === 0) {
      setMode('custom')
      setActiveTab('text')
      return
    }
    const added = addCartItem({
      productSlug: product.slug,
      name: product.name,
      image: product.photos[0]?.src,
      previewImage: getPreviewImage(mode),
      customization: { kind: 'clicker', text, keyFilamentId: keyFilament.id, housingFilamentId: housingFilament.id, letterFilamentId: letterFilament.id },
      summary: `Teks: ${text}`,
      unitPrice: price,
      options: [
        { label: 'Warna keycap', value: filamentLabel(keyFilament), color: keyFilament.colorHex },
        { label: 'Warna rumah', value: filamentLabel(housingFilament), color: housingFilament.colorHex },
        { label: 'Warna huruf', value: filamentLabel(letterFilament), color: letterFilament.colorHex },
      ],
    })
    if (added) toast.success('Ditambahkan ke keranjang.', { action: { label: 'Lihat keranjang', onClick: () => void router.push(ROUTES.CART) } })
    else toast.error('Keranjang belum bisa menyimpan pesanan. Periksa pengaturan penyimpanan browser.')
  }, [product, text, price, keyFilament, housingFilament, letterFilament, router, getPreviewImage, mode])

  const getShareDraft = useCallback((): ShareDraft => {
    const image = getShareImage(mode) ?? product.photos[0]?.src
    if (!text) return { title: product.name, productName: product.name, image }
    const params = compactParams({ t: text, k: keyFilament.id, h: housingFilament.id, l: letterFilament.id })
    return { title: `${text} · ${product.name}`, productName: product.name, image, design: { slug: product.slug, params } }
  }, [text, keyFilament, housingFilament, letterFilament, product, mode, getShareImage])

  return <ClickerContext.Provider value={{
    captureRef,
    product, filaments, text, keyFilament, housingFilament, letterFilament, keyColor: keyFilament.colorHex, housingColor: housingFilament.colorHex, letterColor: letterFilament.colorHex, status, activeTab, mode, price,
    closeDrawer, toggleMode, setStatus, setKeyColor, setHousingColor, setLetterColor, typeChar, deleteChar, toggleTab, handleCta, getShareDraft,
  }}>{children}</ClickerContext.Provider>
}

export const useClickerContext = () => {
  const context = useContext(ClickerContext)
  if (!context) throw new Error('useClickerContext requires the clicker customizer provider')
  return context
}

export default ClickerProvider
