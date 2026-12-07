import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import { getFilaments } from '@/services/filament'
import { getProduct } from '@/services/product'
import { getShopSettings } from '@/services/shop'
import { requestOrigin } from '@/utils/request'
import { SHARE_CARD_DESCRIPTION, shareCardTitle } from '@/utils/share-copy'
import { designQueryString } from '@/utils/share-design'
import { MAINTENANCE_REDIRECT, isMaintenanceActive } from '@/utils/shop'
import type { ProductPageProps } from '@/types/product'
import PageContent from './_components/page-content'

const PageProduct = ({ product, filaments, design, ogImage, ogTitle }: ProductPageProps) => {
  const title = `${product.seoTitle ?? product.name} | Lunika Studio`
  return <>
    <Head>
      <title>{title}</title>
      <meta name="description" content={product.description} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={ogTitle ?? title} />
      <meta property="og:description" content={ogTitle ? SHARE_CARD_DESCRIPTION : product.description} />
      <meta property="og:locale" content="id_ID" />
      <meta property="og:site_name" content="Lunika Studio" />
      {ogImage && <>
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
      </>}
    </Head>
    <PageContent product={product} filaments={filaments} design={design} />
  </>
}

// Halaman ini punya bilah bawah sendiri (harga dan keranjang) dan mengisi layar, jadi tanpa jarak bawah.
PageProduct.flush = true

export const getServerSideProps: GetServerSideProps<ProductPageProps> = async ({ params, query, req, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  if (isMaintenanceActive((await getShopSettings()).data)) return MAINTENANCE_REDIRECT
  const result = await getProduct(String(params?.slug ?? ''))
  if (!result.status) throw new Error(result.message)
  if (!result.data) return { notFound: true }
  // Pilihan warna hanya dibutuhkan produk kustom. Bila gagal dimuat, halaman jatuh ke tampilan foto, bukan error.
  const filaments = result.data.hasCustomization ? (await getFilaments()).data ?? [] : []
  // Tautan yang membawa desain (`?t=…`) mendapat gambar pratinjau dinamis dari /api/og; tautan polos tidak.
  const design = designQueryString(query)
  const origin = requestOrigin(req)
  const ogImage = result.data.hasCustomization && query.t && origin ? `${origin}/api/og/${encodeURIComponent(result.data.slug)}?${design}` : undefined
  const ogTitle = ogImage ? shareCardTitle(result.data.slug, typeof query.t === 'string' ? query.t : undefined) : undefined
  return { props: { product: result.data, filaments, ...(ogImage ? { ogImage } : {}), ...(ogTitle ? { ogTitle } : {}) } }
}

export default PageProduct
