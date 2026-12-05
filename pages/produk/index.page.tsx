import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import type { CatalogPageProps } from '@/types/catalog'
import { getCatalogPageProps } from '@/services/catalog'
import PageContextProvider from './_context'
import PageContent from './_components/page-content'

const PageProducts = (props: CatalogPageProps) => <PageContextProvider {...props}>
  <Head><title>Katalog produk | Lunika Studio</title></Head>
  <PageContent />
</PageContextProvider>

export const getServerSideProps: GetServerSideProps<CatalogPageProps> = async ({ query, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  return { props: await getCatalogPageProps(query) }
}

export default PageProducts
