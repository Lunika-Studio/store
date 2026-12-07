import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import PageContextProvider from './_context'
import PageContent from './_components/page-content'
import { getShopSettings } from '@/services/shop'
import type { ShopSettings } from '@/types/shop'
import { MAINTENANCE_REDIRECT, isMaintenanceActive } from '@/utils/shop'

type CheckoutPageProps = { shop: ShopSettings | null }

const PageCheckout = ({ shop }: CheckoutPageProps) => <>
  <Head>
    <title>Checkout | Lunika Studio</title>
    <meta name="robots" content="noindex" />
  </Head>
  <PageContextProvider shop={shop}><PageContent /></PageContextProvider>
</>

export const getServerSideProps: GetServerSideProps<CheckoutPageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  const settings = await getShopSettings()
  if (isMaintenanceActive(settings.data)) return MAINTENANCE_REDIRECT
  // Checkout ditutup: kembalikan ke keranjang, yang menampilkan pemberitahuan dan menonaktifkan tombol Checkout.
  if (settings.data?.enabled === false) return { redirect: { destination: '/keranjang', permanent: false } }
  return { props: { shop: settings.data } }
}

export default PageCheckout
