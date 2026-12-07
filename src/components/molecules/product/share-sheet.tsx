import { Link2, MessageCircle, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'
import { useShareLink } from '@/hooks/useShareLink'
import type { ShareDraft } from '@/types/share'
import { whatsappMessage } from '@/utils/share-copy'
import ProductDrawer from './product-drawer'

interface ShareSheetProps { open: boolean; draft: ShareDraft | null; onClose: () => void }

const optionClass = 'grid justify-items-center gap-2 text-sm font-medium disabled:opacity-50'
const circleClass = 'grid size-12 place-items-center rounded-full text-white'

// Sheet bagikan: kartu pratinjau (gambar, judul, tautan) seperti yang diterima teman, lalu WhatsApp, salin tautan, dan menu bagikan perangkat.
const ShareSheet = ({ open, draft, onClose }: ShareSheetProps) => {
  const link = useShareLink(draft)
  const ready = link.status === 'ready'
  const url = link.status === 'ready' ? link.url : ''
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const title = draft?.title ?? ''

  const openWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(whatsappMessage(draft?.productName ?? title, draft?.design?.params.t, url))}`, '_blank', 'noopener,noreferrer')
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
      await navigator.share({ title, text: whatsappMessage(draft?.productName ?? title, draft?.design?.params.t, url), url })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) toast.error('Tautan belum bisa dibagikan.')
    }
  }

  return <ProductDrawer open={open} onClose={onClose} title="Bagikan" description="Bagikan tautan produk ini lewat WhatsApp, salin tautan, atau aplikasi lain.">
    <div className="grid gap-5">
      <div className="overflow-hidden rounded-2xl border bg-card">
        {draft?.image && <img className="h-52 w-full bg-secondary object-contain" src={draft.image} alt="" />}
        <div className="grid gap-1 p-3">
          <p className="font-bold">{title}</p>
          {ready
            ? <p className="truncate text-sm text-muted-foreground">{url.replace(/^https?:\/\//, '')}</p>
            : <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Spinner className="size-4" aria-hidden="true" />Membuat tautan…</p>}
        </div>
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
