import { ShoppingCart } from 'lucide-react'
import type { Ref } from 'react'
import { Button } from '@/components/ui/button'

interface ProductFooterProps {
  ref?: Ref<HTMLDivElement>
  /** Keterangan kecil di atas harga, misalnya "Mulai dari" atau "6 tombol". */
  caption: string
  priceText: string
  ctaLabel: string
  onCta: () => void
}

const ProductFooter = ({ ref, caption, priceText, ctaLabel, onCta }: ProductFooterProps) => (
  <div ref={ref} className="fixed bottom-0 left-1/2 z-20 w-full max-w-[700px] -translate-x-1/2 border-t bg-background pb-[env(safe-area-inset-bottom)]">
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div>
        <p className="text-xs text-muted-foreground">{caption}</p>
        <p className="text-xl leading-tight font-extrabold">{priceText}</p>
      </div>
      <Button className="h-12 px-5" onClick={onCta}><ShoppingCart aria-hidden="true" />{ctaLabel}</Button>
    </div>
  </div>
)

export default ProductFooter
