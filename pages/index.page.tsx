import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import PageContextProvider from './home/_context'
import PageContent from './home/_components/page-content'
import ComingSoon from './home/_components/coming-soon'
import type { CatalogPageProps } from '@/types/catalog'
import { getCatalogPageProps } from '@/services/catalog'
import { getShopSettings } from '@/services/shop'
import { isMaintenanceActive } from '@/utils/shop'

type HomePageProps = { maintenanceMode: true } | ({ maintenanceMode: false } & CatalogPageProps)

const PageHome = (props: HomePageProps) => {
  if (props.maintenanceMode) return <>
    <Head><title>Coming Soon | Lunika Studio</title><meta name="description" content="Toko Lunika Studio segera hadir." /></Head>
    <ComingSoon />
  </>

  return <PageContextProvider {...props}>
    <Head><title>Lunika Studio | Produk 3D Printing</title></Head>
    <PageContent />
  </PageContextProvider>
}

export const getServerSideProps: GetServerSideProps<HomePageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  // Mode maintenance diatur owner dari dashboard (Pengaturan) dan hanya berlaku di produksi. Bila pengaturan tidak terbaca, beranda tetap dimuat apa adanya.
  const settings = await getShopSettings()
  if (isMaintenanceActive(settings.data)) return { props: { maintenanceMode: true } }
  return { props: { maintenanceMode: false, ...await getCatalogPageProps({}) } }
}

export default PageHome
