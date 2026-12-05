import type { AppProps } from 'next/app'
import Head from 'next/head'
import PageLayout from '@/components/layout/page-layout'
import '@/styles/main.css'

const App = ({ Component, pageProps }: AppProps) => <>
  <Head><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="description" content="Produk 3D printing dan desain orisinal dari Lulika Studio." /><meta name="robots" content="noindex, nofollow" /></Head>
  <PageLayout><Component {...pageProps} /></PageLayout>
</>

export default App
