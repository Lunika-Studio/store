import { useRouter } from 'next/router'
import { createContext, useCallback, useContext, useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ROUTES } from '@/constants/url'
import type { Product } from '@/types/product'
import { addCartItem } from '@/utils/cart'
import type { ViewerStatus } from './clicker-viewer'
import { colorName } from './utils/colors'
import { clickerPrice } from './utils/pricing'

export const MAX_LENGTH = 10
export type OptionTab = 'text' | 'color' | 'info'
export type ViewMode = 'custom' | 'photos'

const clean = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, MAX_LENGTH)

interface ClickerContextValue {
  product: Product
  text: string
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
  setKeyColor: (value: string) => void
  setHousingColor: (value: string) => void
  setLetterColor: (value: string) => void
  handleTextChange: (event: ChangeEvent<HTMLInputElement>) => void
  toggleTab: (tab: OptionTab) => void
  handleCta: () => void
}

const ClickerContext = createContext<ClickerContextValue | null>(null)

const ClickerProvider = ({ product, children }: { product: Product; children: ReactNode }) => {
  const router = useRouter()
  const [text, setText] = useState('LUNIKA')
  const [keyColor, setKeyColor] = useState('#ff7aa8')
  const [housingColor, setHousingColor] = useState('#ff7aa8')
  const [letterColor, setLetterColor] = useState('#f4f1ea')
  const [status, setStatus] = useState<ViewerStatus>('loading')
  const [activeTab, setActiveTab] = useState<OptionTab | null>(null)
  const [mode, setMode] = useState<ViewMode>('custom')
  const price = useMemo(() => clickerPrice(product, text.length), [product, text.length])

  const handleTextChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setText(clean(event.target.value)), [])
  const toggleTab = useCallback((tab: OptionTab) => setActiveTab(current => current === tab ? null : tab), [])
  const closeDrawer = useCallback(() => setActiveTab(null), [])
  const toggleMode = useCallback(() => setMode(current => current === 'custom' ? 'photos' : 'custom'), [])

  const handleCta = useCallback(() => {
    if (text.length === 0) {
      setMode('custom')
      setActiveTab('text')
      return
    }
    const added = addCartItem({
      productSlug: product.slug,
      name: product.name,
      summary: `Teks: ${text}`,
      unitPrice: price,
      options: [
        { label: 'Warna keycap', value: colorName(keyColor), color: keyColor },
        { label: 'Warna rumah', value: colorName(housingColor), color: housingColor },
        { label: 'Warna huruf', value: colorName(letterColor), color: letterColor },
      ],
    })
    if (added) toast.success('Ditambahkan ke keranjang.', { action: { label: 'Lihat keranjang', onClick: () => void router.push(ROUTES.CART) } })
    else toast.error('Keranjang belum bisa menyimpan pesanan. Periksa pengaturan penyimpanan browser.')
  }, [product, text, price, keyColor, housingColor, letterColor, router])

  return <ClickerContext.Provider value={{
    product, text, keyColor, housingColor, letterColor, status, activeTab, mode, price,
    closeDrawer, toggleMode, setStatus, setKeyColor, setHousingColor, setLetterColor, handleTextChange, toggleTab, handleCta,
  }}>{children}</ClickerContext.Provider>
}

export const useClickerContext = () => {
  const context = useContext(ClickerContext)
  if (!context) throw new Error('useClickerContext requires the clicker customizer provider')
  return context
}

export default ClickerProvider
