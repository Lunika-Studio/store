import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import PageContent from './_components/page-content'
import { getShopSettings } from '@/services/shop'
import { MAINTENANCE_REDIRECT, isMaintenanceActive } from '@/utils/shop'

type CartPageProps = { checkoutOpen: boolean }

const PageCart = ({ checkoutOpen }: CartPageProps) => <>
  <Head><title>Keranjang | Lunika Studio</title></Head>
  <PageContent checkoutOpen={checkoutOpen} />
</>

export const getServerSideProps: GetServerSideProps<CartPageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  // Bila pengaturan tidak terbaca, tombol tetap aktif; API menolak pesanan saat checkout memang ditutup.
  const settings = await getShopSettings()
  if (isMaintenanceActive(settings.data)) return MAINTENANCE_REDIRECT
  return { props: { checkoutOpen: settings.data?.enabled !== false } }
}

export default PageCart
