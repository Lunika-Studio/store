import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/router'
import { ROUTES } from '@/constants/url'
import { useStageVars } from '@/hooks/useStageVars'
import type { Product } from '@/types/product'
import { addCartItem } from '@/utils/cart'
import { formatCurrency } from '@/utils/number'
import { productAvailability } from '@/utils/product'
import PhotoCarousel from './photo-carousel'
import ProductDrawer from './product-drawer'
import ProductFooter from './product-footer'
import ProductStage from './product-stage'

// Tampilan bawaan produk tanpa kustomisasi: carousel foto, info, harga, dan tombol keranjang.
const DefaultProductView = ({ product }: { product: Product }) => {
  const router = useRouter()
  const { footerRef, style } = useStageVars()
  const [infoOpen, setInfoOpen] = useState(false)

  const handleAdd = useCallback(() => {
    const added = addCartItem({ productSlug: product.slug, name: product.name, image: product.photos[0]?.src, summary: '', options: [], unitPrice: product.price })
    if (added) toast.success('Ditambahkan ke keranjang.', { action: { label: 'Lihat keranjang', onClick: () => void router.push(ROUTES.CART) } })
    else toast.error('Keranjang belum bisa menyimpan pesanan. Periksa pengaturan penyimpanan browser.')
  }, [product, router])

  return <div style={style}>
    <ProductStage title={product.name} infoActive={infoOpen} onInfo={() => setInfoOpen(open => !open)}>
      <PhotoCarousel photos={product.photos} />
    </ProductStage>
    <ProductFooter ref={footerRef} caption="Harga" priceText={formatCurrency(product.price)} ctaLabel="Tambah ke keranjang" iconOnly onCta={handleAdd} />
    <ProductDrawer open={infoOpen} onClose={() => setInfoOpen(false)} title={product.name} description="Keterangan produk." action="none">
      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">{product.description}</p>
        <p className="text-sm text-muted-foreground">{productAvailability(product)}</p>
      </div>
    </ProductDrawer>
  </div>
}

export default DefaultProductView
