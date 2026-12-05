import DefaultProductView from '@/components/molecules/product/default-product-view'
import { getCustomizer } from '@/components/molecules/preview/registry'
import type { Product } from '@/types/product'

// Komponen kustom dipakai bila produk bertanda `hasCustomization` dan slug-nya ada di `preview/mapping.ts`;
// selain itu tampilan bawaan (carousel foto). H1 dan deskripsi tetap ada di HTML server untuk SEO.
const PageContent = ({ product }: { product: Product }) => {
  const Customizer = product.hasCustomization ? getCustomizer(product.slug) : null
  return <>
    <h1 className="sr-only">{product.seoTitle ?? product.name}</h1>
    <p className="sr-only">{product.description}</p>
    {Customizer ? <Customizer product={product} /> : <DefaultProductView product={product} />}
  </>
}

export default PageContent
