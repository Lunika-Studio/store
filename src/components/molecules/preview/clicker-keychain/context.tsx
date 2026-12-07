import { useRouter } from 'next/router'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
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
import { loadCharacterManifest, type CharacterOption } from './utils/characters'
import { clickerPrice } from './utils/pricing'

export const MAX_LENGTH = CLICKER_MAX_LENGTH
export type OptionTab = 'text' | 'color' | 'info' | 'character'
export type ClickerVariant = 'clicker' | 'character'
/** Panjang teks varian karakter: minimal 1 (CTA butuh teks), maksimal 7 (rumah terpanjang yang tersedia untuk varian ini). */
export const CHARACTER_MAX_LENGTH = 7
export type ViewMode = 'custom' | 'photos'

/** Nama filament yang jadi pilihan awal bila ada; selain itu filament pertama/kedua dari daftar. */
const DEFAULT_KEY = 'Pink'
const DEFAULT_LETTER = 'Putih'
export { filamentLabel }
export const CHAR_PATTERN = /^[A-Za-z0-9]$/

interface ClickerContextValue {
  variant: ClickerVariant
  maxLength: number
  characters: CharacterOption[]
  character: CharacterOption | null
  setCharacter: (key: string) => void
  /** Varian karakter: warna ikut karakter, jadi pilihan warna tidak ditampilkan. */
  colorsLocked: boolean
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

const ClickerProvider = ({ product, filaments, design, variant = 'clicker', children }: { product: Product; filaments: Filament[]; design?: Record<string, string>; variant?: ClickerVariant; children: ReactNode }) => {
  const router = useRouter()
  // Tautan yang dibagikan membawa desain di query (`?t=…`); selain itu mulai dari desain bawaan.
  const [shared] = useState(() => parseClickerDesign(design ?? router.query, filaments))
  const maxLength = variant === 'character' ? CHARACTER_MAX_LENGTH : MAX_LENGTH
  const [text, setText] = useState((shared.text ?? 'LUNIKA').slice(0, maxLength))
  const [keyId, setKeyColor] = useState(() => shared.keyId ?? pickDefaultFilament(filaments, DEFAULT_KEY, 0))
  const [housingId, setHousingColor] = useState(() => shared.housingId ?? pickDefaultFilament(filaments, DEFAULT_KEY, 0))
  const [letterId, setLetterColor] = useState(() => shared.letterId ?? pickDefaultFilament(filaments, DEFAULT_LETTER, 1))
  const [characters, setCharacters] = useState<CharacterOption[]>([])
  const [characterKey, setCharacterKey] = useState<string | null>(null)
  const character = useMemo(() => characters.find(item => item.key === characterKey) ?? null, [characters, characterKey])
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
    if (CHAR_PATTERN.test(char)) setText(current => current.length < maxLength ? current + char.toUpperCase() : current)
  }, [maxLength])
  const deleteChar = useCallback(() => setText(current => current.slice(0, -1)), [])
  const toggleTab = useCallback((tab: OptionTab) => setActiveTab(current => current === tab ? null : tab), [])
  const closeDrawer = useCallback(() => setActiveTab(null), [])
  const toggleMode = useCallback(() => {
    if (mode === 'custom') rememberPreview()
    setMode(mode === 'custom' ? 'photos' : 'custom')
  }, [mode, rememberPreview])

  const setCharacter = useCallback((key: string) => {
    if (characters.some(item => item.key === key)) setCharacterKey(key)
  }, [characters])
  useEffect(() => {
    if (variant !== 'character') return
    let cancelled = false
    void loadCharacterManifest().then(list => {
      if (cancelled || list.length === 0) return
      setCharacters(list)
      setCharacterKey(list.find(item => item.key === shared.character)?.key ?? list[0].key)
    })
    return () => { cancelled = true }
  }, [variant])

  const handleCta = useCallback(() => {
    if (text.length === 0) {
      setMode('custom')
      setActiveTab('text')
      return
    }
    if (variant === 'character') {
      if (!character) {
        toast.error('Karakter belum tersedia untuk saat ini. Coba lagi nanti.')
        return
      }
      const colors = { house: character.colors.house, keycap: character.colors.keycap, letter: character.colors.letter }
      const addedCharacter = addCartItem({
        productSlug: product.slug,
        name: product.name,
        image: product.photos[0]?.src,
        previewImage: getPreviewImage(mode),
        customization: { kind: 'character', text, characterKey: character.key, characterLabel: character.label, colors },
        summary: `Teks: ${text}`,
        unitPrice: price,
        options: [
          { label: 'Karakter', value: character.label },
          { label: 'Warna rumah', value: colors.house, color: colors.house },
          { label: 'Warna keycap', value: colors.keycap, color: colors.keycap },
          { label: 'Warna huruf', value: colors.letter, color: colors.letter },
        ],
      })
      if (addedCharacter) toast.success('Ditambahkan ke keranjang.', { action: { label: 'Lihat keranjang', onClick: () => void router.push(ROUTES.CART) } })
      else toast.error('Keranjang belum bisa menyimpan pesanan. Periksa pengaturan penyimpanan browser.')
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
  }, [product, text, price, keyFilament, housingFilament, letterFilament, router, getPreviewImage, mode, variant, character])

  const getShareDraft = useCallback((): ShareDraft => {
    const image = getShareImage(mode) ?? product.photos[0]?.src
    if (!text) return { title: product.name, productName: product.name, image }
    const params = variant === 'character' && character ? compactParams({ t: text, ch: character.key }) : compactParams({ t: text, k: keyFilament.id, h: housingFilament.id, l: letterFilament.id })
    return { title: `${text} · ${product.name}`, productName: product.name, image, design: { slug: product.slug, params } }
  }, [text, keyFilament, housingFilament, letterFilament, product, mode, getShareImage, variant, character])

  return <ClickerContext.Provider value={{
    variant, maxLength, characters, character, setCharacter,
    captureRef,
    product, filaments, text, keyFilament, housingFilament, letterFilament, keyColor: character?.colors.keycap ?? keyFilament.colorHex, housingColor: character?.colors.house ?? housingFilament.colorHex, letterColor: character?.colors.letter ?? letterFilament.colorHex, colorsLocked: variant === 'character' && character !== null, status, activeTab, mode, price,
    closeDrawer, toggleMode, setStatus, setKeyColor, setHousingColor, setLetterColor, typeChar, deleteChar, toggleTab, handleCta, getShareDraft,
  }}>{children}</ClickerContext.Provider>
}

export const useClickerContext = () => {
  const context = useContext(ClickerContext)
  if (!context) throw new Error('useClickerContext requires the clicker customizer provider')
  return context
}

export default ClickerProvider
