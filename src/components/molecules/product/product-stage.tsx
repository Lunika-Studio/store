import { ArrowLeft, Info, Maximize2, Minimize2 } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/url'
import Watermark from './watermark'

interface ProductStageProps {
  title: string
  /** Baris kecil di bawah judul, misalnya ukuran. */
  subtitle?: string
  infoActive: boolean
  onInfo: () => void
  /** Tombol ikon tambahan di kolom kanan atas, di bawah Info dan layar penuh. */
  actions?: ReactNode
  /** Kontrol melayang di kanan bawah. */
  floating?: ReactNode
  /** Kontrol di kiri bawah, misalnya thumbnail pindah ke foto asli. */
  corner?: ReactNode
  /** Watermark logo diagonal di atas visual (untuk tampilan 3D). */
  watermark?: boolean
  /** Visual utama: canvas 3D atau carousel foto. */
  children: ReactNode
}

// Kerangka area visual produk: judul, ikon Info/layar penuh, dan slot untuk visual serta kontrol.
// Butuh `--header-h` dan `--footer-h` dari `useStageVars` di elemen induk.
const ProductStage = ({ title, subtitle, infoActive, onInfo, actions, floating, corner, watermark = false, children }: ProductStageProps) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    setCanFullscreen(document.fullscreenEnabled)
    const onChange = () => setFullscreen(document.fullscreenElement === stageRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await stageRef.current?.requestFullscreen()
    } catch {
      setCanFullscreen(false)
    }
  }, [])

  return <div ref={stageRef} className="relative isolate -mx-4 h-[calc(100dvh-var(--header-h)-var(--footer-h))] min-h-72 overflow-hidden bg-secondary min-[580px]:-mx-8 [&:fullscreen]:mx-0 [&:fullscreen]:h-dvh">
    {watermark && <Watermark />}
    {children}
    <div className="pointer-events-none absolute top-3 right-20 left-3 flex items-center gap-2">
      <Button className="pointer-events-auto size-11 shrink-0 rounded-full shadow-md" size="icon" variant="outline" asChild><Link href={ROUTES.HOME} aria-label="Kembali ke beranda" title="Kembali"><ArrowLeft aria-hidden="true" /></Link></Button>
      <div className="min-w-0">
        <p className="truncate text-2xl font-extrabold tracking-tight text-foreground/80">{title}</p>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
    <div className="absolute top-3 right-3 flex flex-col gap-2">
      <Button className="size-11 rounded-full shadow-md" size="icon" variant="outline" onClick={onInfo} aria-expanded={infoActive} aria-label="Info produk" title="Info"><Info aria-hidden="true" /></Button>
      {canFullscreen && <Button className="size-11 rounded-full shadow-md" size="icon" variant="outline" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? 'Keluar layar penuh' : 'Layar penuh'} title="Layar penuh">
        {fullscreen ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
      </Button>}
      {actions}
    </div>
    {corner && <div className="absolute bottom-4 left-3">{corner}</div>}
    {floating && <div className="absolute right-3 bottom-4 flex flex-col gap-2">{floating}</div>}
  </div>
}

export default ProductStage
