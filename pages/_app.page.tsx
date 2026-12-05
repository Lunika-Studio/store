import type { AppProps } from 'next/app'
import Head from 'next/head'
import PageLayout from '@/components/layout/page-layout'
import { Toaster } from '@/components/ui/sonner'
import '@/styles/main.css'

type PageComponent = AppProps['Component'] & { hideNav?: boolean }

const App = ({ Component, pageProps }: AppProps) => <>
  <Head><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="description" content="Produk 3D printing dan desain orisinal dari Lunika Studio." /><meta name="robots" content="noindex, nofollow" /></Head>
  <PageLayout hideNav={(Component as PageComponent).hideNav}><Component {...pageProps} /></PageLayout>
  <Toaster position="top-center" />
</>

export default App
