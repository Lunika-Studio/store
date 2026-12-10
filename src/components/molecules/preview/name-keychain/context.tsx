import { useRouter } from 'next/router'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ROUTES } from '@/constants/url'
import { usePreviewSnapshot } from '@/hooks/usePreviewSnapshot'
import type { PreviewCaptureRef } from '@/types/preview'
import type { Filament, Product } from '@/types/product'
import { addCartItem } from '@/utils/cart'
import type { ShareDraft } from '@/types/share'
import { compactParams, NAME_MAX_LENGTH, parseNameDesign, sizeParam } from '@/utils/share-design'
import { filamentLabel, pickDefaultFilament } from '../shared/filaments'
import type { NameSize, ViewerStatus } from './name-viewer'
import { DEFAULT_FONT_KEY, getNameFont, type NameFont } from './utils/fonts'
import { nameKeychainPrice } from './utils/pricing'

export const MAX_LENGTH = NAME_MAX_LENGTH
export type OptionTab = 'text' | 'font' | 'color' | 'info'
export type ViewMode = 'custom' | 'photos'
export { filamentLabel }

const DEFAULT_BODY = 'Pink'
const DEFAULT_FONT_COLOR = 'Putih'
export const CHAR_PATTERN = /^[A-Za-z0-9 ]$/

interface NameKeychainContextValue {
  captureRef: PreviewCaptureRef
  product: Product
  filaments: Filament[]
  text: string
  font: NameFont
  bodyFilament: Filament
  fontFilament: Filament
  size: NameSize | null
  status: ViewerStatus
  activeTab: OptionTab | null
  mode: ViewMode
  price: number
  closeDrawer: () => void
  toggleMode: () => void
  /** Snapshot desain terakhir, untuk thumbnail "3D" saat mode foto. */
  designImage?: string
  setStatus: (status: ViewerStatus) => void
  setSize: (size: NameSize | null) => void
  setFontKey: (key: string) => void
  setBodyColor: (filamentId: string) => void
  setFontColor: (filamentId: string) => void
  typeChar: (char: string) => void
  deleteChar: () => void
  toggleTab: (tab: OptionTab) => void
  handleCta: () => void
  getShareDraft: () => ShareDraft
}

const NameKeychainContext = createContext<NameKeychainContextValue | null>(null)

const NameKeychainProvider = ({ product, filaments, design, children }: { product: Product; filaments: Filament[]; design?: Record<string, string>; children: ReactNode }) => {
  const router = useRouter()
  // Tautan yang dibagikan membawa desain di query (`?t=…`); selain itu mulai dari desain bawaan.
  const [shared] = useState(() => parseNameDesign(design ?? router.query, filaments))
  const [text, setText] = useState(shared.text ?? 'Lunika')
  const [fontKey, setFontKey] = useState(shared.fontKey ?? DEFAULT_FONT_KEY)
  const [bodyId, setBodyColor] = useState(() => shared.bodyId ?? pickDefaultFilament(filaments, DEFAULT_BODY, 0))
  const [fontColorId, setFontColor] = useState(() => shared.fontColorId ?? pickDefaultFilament(filaments, DEFAULT_FONT_COLOR, 1))
  const [size, setSize] = useState<NameSize | null>(null)
  const [status, setStatus] = useState<ViewerStatus>('loading')
  const [activeTab, setActiveTab] = useState<OptionTab | null>(null)
  const [mode, setMode] = useState<ViewMode>('custom')
  const { captureRef, rememberPreview, getPreviewImage, getShareImage, rememberedImage: designImage } = usePreviewSnapshot()
  const byId = useCallback((id: string) => filaments.find(item => item.id === id) ?? filaments[0], [filaments])
  const bodyFilament = byId(bodyId)
  const fontFilament = byId(fontColorId)
  const font = getNameFont(fontKey)
  const price = useMemo(() => nameKeychainPrice(product, text), [product, text])

  // Teks hanya berubah lewat dua fungsi ini (papan ketik di drawer atau papan ketik fisik): huruf, angka, dan spasi tunggal di tengah.
  const typeChar = useCallback((char: string) => {
    if (!CHAR_PATTERN.test(char)) return
    setText(current => {
      if (current.length >= MAX_LENGTH) return current
      if (char === ' ' && (current.length === 0 || current.endsWith(' '))) return current
      return current + char
    })
  }, [])
  const deleteChar = useCallback(() => setText(current => current.slice(0, -1)), [])
  const toggleTab = useCallback((tab: OptionTab) => setActiveTab(current => current === tab ? null : tab), [])
  const closeDrawer = useCallback(() => setActiveTab(null), [])
  const toggleMode = useCallback(() => {
    if (mode === 'custom') rememberPreview()
    setMode(mode === 'custom' ? 'photos' : 'custom')
  }, [mode, rememberPreview])

  const handleCta = useCallback(() => {
    const name = text.trim()
    if (name.length === 0) {
      setMode('custom')
      setActiveTab('text')
      return
    }
    const added = addCartItem({
      productSlug: product.slug,
      name: product.name,
      image: product.photos[0]?.src,
      previewImage: getPreviewImage(mode),
      customization: { kind: 'name', text: name, fontKey: font.key, bodyFilamentId: bodyFilament.id, fontFilamentId: fontFilament.id },
      summary: `Teks: ${name}`,
      unitPrice: price,
      options: [
        { label: 'Font', value: font.label },
        { label: 'Warna badan', value: filamentLabel(bodyFilament), color: bodyFilament.colorHex },
        { label: 'Warna font dan gantungan', value: filamentLabel(fontFilament), color: fontFilament.colorHex },
      ],
    })
    if (added) toast.success('Ditambahkan ke keranjang.', { action: { label: 'Lihat keranjang', onClick: () => void router.push(ROUTES.CART) } })
    else toast.error('Keranjang belum bisa menyimpan pesanan. Periksa pengaturan penyimpanan browser.')
  }, [product, text, price, font, bodyFilament, fontFilament, router, getPreviewImage, mode])

  const getShareDraft = useCallback((): ShareDraft => {
    const name = text.trim()
    const image = getShareImage(mode) ?? product.photos[0]?.src
    if (!name) return { title: product.name, productName: product.name, image }
    const params = compactParams({ t: name, f: font.key, b: bodyFilament.id, c: fontFilament.id, z: sizeParam(size) })
    return { title: `${name} · ${product.name}`, productName: product.name, image, design: { slug: product.slug, params } }
  }, [text, font, bodyFilament, fontFilament, size, product, mode, getShareImage])

  return <NameKeychainContext.Provider value={{
    captureRef,
    product, filaments, text, font, bodyFilament, fontFilament, size, status, activeTab, mode, price,
    closeDrawer, toggleMode, designImage, setStatus, setSize, setFontKey, setBodyColor, setFontColor, typeChar, deleteChar, toggleTab, handleCta, getShareDraft,
  }}>{children}</NameKeychainContext.Provider>
}

export const useNameKeychainContext = () => {
  const context = useContext(NameKeychainContext)
  if (!context) throw new Error('useNameKeychainContext requires the name keychain customizer provider')
  return context
}

export default NameKeychainProvider
