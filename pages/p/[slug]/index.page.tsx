import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import { getFilaments } from '@/services/filament'
import { getProduct } from '@/services/product'
import { getShopSettings } from '@/services/shop'
import { MAINTENANCE_REDIRECT, isMaintenanceActive } from '@/utils/shop'
import type { ProductPageProps } from '@/types/product'
import PageContent from './_components/page-content'

const PageProduct = ({ product, filaments }: ProductPageProps) => {
  const title = `${product.seoTitle ?? product.name} | Lunika Studio`
  return <>
    <Head>
      <title>{title}</title>
      <meta name="description" content={product.description} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={product.description} />
      <meta property="og:locale" content="id_ID" />
      <meta property="og:site_name" content="Lunika Studio" />
    </Head>
    <PageContent product={product} filaments={filaments} />
  </>
}

// Halaman ini punya bilah bawah sendiri (harga dan keranjang) dan mengisi layar, jadi tanpa jarak bawah.
PageProduct.flush = true

export const getServerSideProps: GetServerSideProps<ProductPageProps> = async ({ params, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  if (isMaintenanceActive((await getShopSettings()).data)) return MAINTENANCE_REDIRECT
  const result = await getProduct(String(params?.slug ?? ''))
  if (!result.status) throw new Error(result.message)
  if (!result.data) return { notFound: true }
  // Pilihan warna hanya dibutuhkan produk kustom. Bila gagal dimuat, halaman jatuh ke tampilan foto, bukan error.
  const filaments = result.data.hasCustomization ? (await getFilaments()).data ?? [] : []
  return { props: { product: result.data, filaments } }
}

export default PageProduct
