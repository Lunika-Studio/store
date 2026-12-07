import type { GetServerSideProps } from 'next'
import { getFilaments } from '@/services/filament'
import { getProduct } from '@/services/product'
import { getSharedDesign } from '@/services/share'
import { getShopSettings } from '@/services/shop'
import type { ProductPageProps } from '@/types/product'
import { requestOrigin } from '@/utils/request'
import { shareCardTitle } from '@/utils/share-copy'
import { MAINTENANCE_REDIRECT, isMaintenanceActive } from '@/utils/shop'
import PageProduct from '../../p/[slug]/index.page'

// Tautan pendek dari tombol bagikan: menampilkan halaman produk dengan desain yang dibagikan, dan gambar pratinjau dari tangkapan 3D-nya.
export const getServerSideProps: GetServerSideProps<ProductPageProps> = async ({ params, req, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  if (isMaintenanceActive((await getShopSettings()).data)) return MAINTENANCE_REDIRECT
  const shared = await getSharedDesign(String(params?.id ?? ''))
  if (!shared.status) throw new Error(shared.message)
  if (!shared.data) return { notFound: true }
  const product = await getProduct(shared.data.productSlug)
  if (!product.status) throw new Error(product.message)
  if (!product.data) return { notFound: true }
  const filaments = product.data.hasCustomization ? (await getFilaments()).data ?? [] : []
  const origin = requestOrigin(req)
  const ogImage = origin ? `${origin}/api/og/${encodeURIComponent(product.data.slug)}?s=${encodeURIComponent(shared.data.id)}` : undefined
  const ogTitle = shareCardTitle(product.data.slug, shared.data.design.t)
  return { props: { product: product.data, filaments, design: shared.data.design, ...(ogImage ? { ogImage } : {}), ...(ogTitle ? { ogTitle } : {}) } }
}

export default PageProduct
