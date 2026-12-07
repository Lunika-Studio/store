import { Link2, MessageCircle, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'
import { useShareLink } from '@/hooks/useShareLink'
import type { ShareDraft } from '@/types/share'
import { whatsappMessage } from '@/utils/share-copy'
import ProductDrawer from './product-drawer'

interface ShareSheetProps { open: boolean; draft: ShareDraft | null; onClose: () => void }

const optionClass = 'grid justify-items-center gap-2 text-sm font-medium disabled:opacity-50'
const circleClass = 'grid size-12 place-items-center rounded-full text-white'

// Tanda *tebal* WhatsApp ditampilkan sebagai huruf tebal di pratinjau pesan.
const renderMessage = (message: string) => message.split(/\*(.+?)\*/g).map((part, index) => index % 2 === 1 ? <strong key={index}>{part}</strong> : part)

// Sheet bagikan: satu kartu seperti pesan WhatsApp yang diterima teman (gambar, judul, tautan, lalu teks pesan), lalu tombol WhatsApp, salin tautan, dan menu bagikan perangkat.
const ShareSheet = ({ open, draft, onClose }: ShareSheetProps) => {
  const link = useShareLink(draft)
  const ready = link.status === 'ready'
  const url = link.status === 'ready' ? link.url : ''
  const shareId = link.status === 'ready' ? link.id : undefined
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const title = draft?.title ?? ''
  const [imageFailed, setImageFailed] = useState(false)
  useEffect(() => setImageFailed(false), [shareId])
  // Gambar kartu = gambar yang diterima teman (nama, ukuran, harga, logo) begitu tautan jadi; sebelum itu atau bila gagal dimuat, tangkapan 3D.
  const previewImage = shareId && draft?.design && !imageFailed ? `/api/og/${encodeURIComponent(draft.design.slug)}?s=${encodeURIComponent(shareId)}` : draft?.image
  const message = whatsappMessage(draft?.productName ?? title, draft?.design?.params.t, url).trimEnd()

  const openWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Tautan disalin.')
    } catch {
      toast.error('Tautan belum bisa disalin.')
    }
  }
  const shareNative = async () => {
    try {
      await navigator.share({ title, text: message, url })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) toast.error('Tautan belum bisa dibagikan.')
    }
  }

  return <ProductDrawer open={open} onClose={onClose} title="Bagikan" description="Bagikan tautan produk ini lewat WhatsApp, salin tautan, atau aplikasi lain.">
    <div className="grid gap-5">
      <div className="overflow-hidden rounded-2xl border bg-card">
        {previewImage && <img className="aspect-[1200/630] w-full bg-secondary object-contain" src={previewImage} alt="" onError={() => setImageFailed(true)} />}
        <div className="grid gap-1 p-3">
          <p className="font-bold">{title}</p>
          {ready
            ? <p className="truncate text-sm text-muted-foreground">{url.replace(/^https?:\/\//, '')}</p>
            : <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Spinner className="size-4" aria-hidden="true" />Membuat tautan…</p>}
        </div>
        <p className="break-words border-t p-3 text-sm whitespace-pre-line">{renderMessage(message)}</p>
      </div>
      <div className={canNativeShare ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-2 gap-2'}>
        <button type="button" className={optionClass} disabled={!ready} onClick={openWhatsApp}><span className={`${circleClass} bg-[#25d366]`}><MessageCircle aria-hidden="true" className="size-6" /></span>WhatsApp</button>
        <button type="button" className={optionClass} disabled={!ready} onClick={() => void copy()}><span className={`${circleClass} bg-primary`}><Link2 aria-hidden="true" className="size-6" /></span>Salin tautan</button>
        {canNativeShare && <button type="button" className={optionClass} disabled={!ready} onClick={() => void shareNative()}><span className={`${circleClass} bg-primary`}><Share2 aria-hidden="true" className="size-6" /></span>Lainnya</button>}
      </div>
    </div>
  </ProductDrawer>
}

export default ShareSheet
