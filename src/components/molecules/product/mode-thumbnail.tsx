import { Box, Images } from 'lucide-react'
import type { ProductPhoto } from '@/types/product'

interface ModeThumbnailProps {
  isCustom: boolean
  photos: ProductPhoto[]
  onToggle: () => void
}

// Thumbnail kotak di kiri bawah stage untuk berpindah antara pratinjau 3D dan foto asli.
// Saat mode 3D, isinya foto pertama produk; saat mode foto, isinya ikon 3D untuk kembali.
const ModeThumbnail = ({ isCustom, photos, onToggle }: ModeThumbnailProps) => {
  const cover = photos[0]
  const label = isCustom ? 'Lihat foto asli' : 'Kembali ke kustomisasi 3D'

  return <button
    className="relative grid size-18 place-items-center overflow-hidden rounded-lg border-2 border-background bg-background text-foreground shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    type="button"
    onClick={onToggle}
    aria-label={label}
    title={label}
  >
    {isCustom && cover && <img className="size-full object-cover" src={cover.src} alt="" draggable={false} />}
    {isCustom && !cover && <Images className="size-6" aria-hidden="true" />}
    {!isCustom && <Box className="size-6" aria-hidden="true" />}
    <span className="absolute inset-x-0 bottom-0 bg-foreground/60 py-0.5 text-center text-[10px] leading-tight font-semibold text-background">{isCustom ? 'Foto' : '3D'}</span>
  </button>
}

export default ModeThumbnail
