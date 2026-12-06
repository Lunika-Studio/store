import Head from "next/head";
import PageContextProvider from "./_context";
import PageContent from "./_components/page-content";

const PageOrder = () => (
  <>
    <Head>
      <title>Pesanan | Lunika Studio</title>
      <meta name="robots" content="noindex, nofollow" />
      <meta name="referrer" content="no-referrer" />
    </Head>
    <PageContextProvider>
      <PageContent />
    </PageContextProvider>
  </>
);
export default PageOrder;
