import { Box, Images } from 'lucide-react'
import type { ProductPhoto } from '@/types/product'

interface ModeThumbnailProps {
  isCustom: boolean
  photos: ProductPhoto[]
  /** Snapshot desain terakhir; tampil di thumbnail "3D" saat mode foto. */
  designImage?: string
  /** Bagian atas gambar desain (0–1) yang berisi ring dan rantai; dipotong dari thumbnail. */
  hangerShare?: number
  onToggle: () => void
}

// Thumbnail kotak di kiri bawah stage untuk berpindah antara pratinjau 3D dan foto asli.
// Saat mode 3D, isinya foto pertama produk; saat mode foto, isinya pratinjau desain (atau ikon 3D bila belum ada).
// Gambar desain digeser ke bawah supaya ring dan rantai gantungan terpotong dan yang tampil badan produknya.
const ModeThumbnail = ({ isCustom, photos, designImage, hangerShare = 0.43, onToggle }: ModeThumbnailProps) => {
  const cover = photos[0]
  // Tinggi gambar dipilih agar badan produk (di bawah ring) memenuhi area di atas label.
  const designHeight = Math.round(58 / (0.95 - hangerShare))
  const label = isCustom ? 'Lihat foto asli' : 'Kembali ke kustomisasi 3D'

  return <button
    className="relative grid size-18 place-items-center overflow-hidden rounded-lg border-2 border-background bg-secondary text-foreground shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    type="button"
    onClick={onToggle}
    aria-label={label}
    title={label}
  >
    {isCustom && cover && <img className="size-full object-cover" src={cover.src} alt="" draggable={false} />}
    {isCustom && !cover && <Images className="size-6" aria-hidden="true" />}
    {!isCustom && designImage && <img className="absolute bottom-[9px] left-1/2 max-w-none -translate-x-1/2" style={{ height: designHeight }} src={designImage} alt="" draggable={false} />}
    {!isCustom && !designImage && <Box className="size-6" aria-hidden="true" />}
    <span className="absolute inset-x-0 bottom-0 bg-foreground/60 py-0.5 text-center text-[10px] leading-tight font-semibold text-background">{isCustom ? 'Foto' : '3D'}</span>
  </button>
}

export default ModeThumbnail
