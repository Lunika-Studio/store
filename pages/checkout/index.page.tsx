import Head from 'next/head'
import PageContextProvider from './_context'
import PageContent from './_components/page-content'

const PageCheckout = () => <>
  <Head>
    <title>Checkout | Lunika Studio</title>
    <meta name="robots" content="noindex" />
  </Head>
  <PageContextProvider><PageContent /></PageContextProvider>
</>

export default PageCheckout
