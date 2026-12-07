import { Share2, ShoppingCartPlus } from 'lucide-react'
import { useState, type Ref } from 'react'
import { Button } from '@/components/ui/button'
import type { ShareDraft } from '@/types/share'
import ShareSheet from './share-sheet'

interface ProductFooterProps {
  ref?: Ref<HTMLDivElement>
  /** Keterangan kecil di atas harga, misalnya "Mulai dari" atau "6 tombol". */
  caption: string
  priceText: string
  ctaLabel: string
  /** Hanya ikon keranjang+ (label tetap dibaca pembaca layar). */
  iconOnly?: boolean
  onCta: () => void
  /** Bahan yang dibagikan saat tombol bagikan ditekan; bawaannya halaman ini apa adanya. */
  getShare?: () => ShareDraft
}

const ProductFooter = ({ ref, caption, priceText, ctaLabel, iconOnly = false, onCta, getShare }: ProductFooterProps) => {
  const [draft, setDraft] = useState<ShareDraft | null>(null)
  const [open, setOpen] = useState(false)
  const openShare = () => {
    setDraft(getShare ? getShare() : { title: document.title.replace(/ \| Lunika Studio$/, ''), url: window.location.href })
    setOpen(true)
  }
  return <>
    <div ref={ref} className="fixed bottom-0 left-1/2 z-20 w-full max-w-[700px] -translate-x-1/2 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <div>
          <p className="text-xs text-muted-foreground">{caption}</p>
          <p className="text-xl leading-tight font-extrabold">{priceText}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="size-12 p-0" aria-label="Bagikan" onClick={openShare}><Share2 aria-hidden="true" className="size-5" /></Button>
          <Button className={iconOnly ? 'h-12 w-24 p-0' : 'h-12 px-5'} aria-label={iconOnly ? ctaLabel : undefined} onClick={onCta}><ShoppingCartPlus aria-hidden="true" className={iconOnly ? 'size-6' : undefined} />{iconOnly ? null : ctaLabel}</Button>
        </div>
      </div>
    </div>
    <ShareSheet open={open} draft={draft} onClose={() => setOpen(false)} />
  </>
}

export default ProductFooter
