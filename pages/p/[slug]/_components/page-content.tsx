import DefaultProductView from '@/components/molecules/product/default-product-view'
import { getCustomizer } from '@/components/molecules/preview/registry'
import type { ProductPageProps } from '@/types/product'

// Komponen kustom dipakai bila produk bertanda `hasCustomization` dan slug-nya ada di `preview/mapping.ts`;
// selain itu tampilan bawaan (carousel foto). H1 dan deskripsi tetap ada di HTML server untuk SEO.
const PageContent = ({ product, filaments, design }: ProductPageProps) => {
  // Tanpa filament tidak ada warna yang bisa dipilih, jadi tampilan foto yang dipakai.
  const Customizer = product.hasCustomization && filaments.length > 0 ? getCustomizer(product.slug) : null
  return <>
    <h1 className="sr-only">{product.seoTitle ?? product.name}</h1>
    <p className="sr-only">{product.description}</p>
    {Customizer ? <Customizer product={product} filaments={filaments} design={design} /> : <DefaultProductView product={product} />}
  </>
}

export default PageContent
