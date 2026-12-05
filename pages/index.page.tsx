import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import PageContextProvider from './home/_context'
import PageContent from './home/_components/page-content'
import type { CatalogPageProps } from '@/types/catalog'
import { getCatalogPageProps } from '@/services/catalog'

const PageHome = (props: CatalogPageProps) => <PageContextProvider {...props}>
  <Head><title>Lunika Studio | Produk 3D Printing</title></Head>
  <PageContent />
</PageContextProvider>

export const getServerSideProps: GetServerSideProps<CatalogPageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  return { props: await getCatalogPageProps({}) }
}

export default PageHome
