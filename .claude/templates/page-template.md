# Page Template

## `pages/<name>/index.page.tsx`

```tsx
import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import { get<Name>PageProps } from '@/services/<domain>'
import type { <Name>PageProps } from '@/types/<domain>'
import PageContextProvider from './_context'
import PageContent from './_components/page-content'

const Page<Name> = (props: <Name>PageProps) => {
  const title = '<Judul> | Lunika Studio'
  const description = '<Deskripsi>'

  return (
    <PageContextProvider {...props}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
      </Head>
      <PageContent />
    </PageContextProvider>
  )
}

export const getServerSideProps: GetServerSideProps<<Name>PageProps> = async ({ query, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  return { props: await get<Name>PageProps(query) }
}

export default Page<Name>
```

## `pages/<name>/_context.tsx`

```tsx
import { createContext, useContext, type ReactNode } from 'react'
import type { <Name>PageProps } from '@/types/<domain>'

type PageContextValue = <Name>PageProps

const PageContext = createContext<PageContextValue | null>(null)

const PageContextProvider = ({ children, ...props }: <Name>PageProps & { children: ReactNode }) => (
  <PageContext.Provider value={props}>{children}</PageContext.Provider>
)

export const usePageContext = () => {
  const context = useContext(PageContext)
  if (!context) throw new Error('usePageContext requires the <name> provider')
  return context
}

export default PageContextProvider
```

## `pages/<name>/_components/page-content.tsx`

```tsx
import { usePageContext } from '../_context'

const PageContent = () => {
  const { data, error } = usePageContext()

  if (error) return <p role="alert">{error}</p>
  if (!data) return <p>Belum ada data.</p>

  return <section>{/* UI */}</section>
}
export default PageContent
```
