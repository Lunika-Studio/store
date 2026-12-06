import type { AppProps } from 'next/app'
import Head from 'next/head'
import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import PageLayout from '@/components/layout/page-layout'
import { Toaster } from '@/components/ui/sonner'
import '@/styles/main.css'

// Nomor pesanan ada di path /pesanan/<nomor>; samarkan sebelum dikirim agar tidak masuk laporan analitik.
const maskOrderPath = (event: BeforeSendEvent) => ({ ...event, url: event.url.replace(/\/pesanan\/[^/?#]+/, '/pesanan/[nomor]') })

type PageComponent = AppProps['Component'] & { flush?: boolean }

const App = ({ Component, pageProps }: AppProps) => <>
  <Head><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="description" content="Produk 3D printing dan desain orisinal dari Lunika Studio." /><meta name="robots" content="noindex, nofollow" /></Head>
  {pageProps.maintenanceMode === true ? <Component {...pageProps} /> : <PageLayout flush={(Component as PageComponent).flush}><Component {...pageProps} /></PageLayout>}
  <Toaster position="top-center" />
  <Analytics beforeSend={maskOrderPath} />
</>

export default App
