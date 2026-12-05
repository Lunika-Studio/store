---
name: page
description: Conventions for creating or changing storefront pages under pages/ (Next.js pages router, .page.tsx). Use when adding a route, page context, or page components.
---

# Page Skill

## Structure

```
pages/<page>/
├── index.page.tsx         # Head + getServerSideProps + PageContextProvider
├── _context.tsx           # PageContextProvider + usePageContext
└── _components/
    └── page-content.tsx   # Main UI
```

Only files ending in `.page.tsx` become routes. Never create an `app/` folder.

## index.page.tsx

```tsx
import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import { get<Name>PageProps } from '@/services/<domain>'
import type { <Name>PageProps } from '@/types/<domain>'
import PageContextProvider from './_context'
import PageContent from './_components/page-content'

const Page<Name> = (props: <Name>PageProps) => (
  <PageContextProvider {...props}>
    <Head>
      <title><Judul> | Lunika Studio</title>
      <meta name="description" content="<Deskripsi>" />
    </Head>
    <PageContent />
  </PageContextProvider>
)

export const getServerSideProps: GetServerSideProps<<Name>PageProps> = async ({ query, res }) => {
  res.setHeader('Cache-Control', 'private, no-store')
  return { props: await get<Name>PageProps(query) }
}

export default Page<Name>
```

- Use `notFound: true` in `getServerSideProps` when a slug does not exist.
- Props must be JSON-serializable (`null`, not `undefined`).

## _context.tsx

```tsx
const PageContext = createContext<ReturnType<typeof use<Name>> | null>(null)

const PageContextProvider = ({ children, ...props }: <Name>PageProps & { children: ReactNode }) => {
  const value = use<Name>(props)
  return <PageContext.Provider value={value}>{children}</PageContext.Provider>
}

export const usePageContext = () => {
  const context = useContext(PageContext)
  if (!context) throw new Error('usePageContext requires the <name> provider')
  return context
}

export default PageContextProvider
```

## page-content.tsx

Handle in order with early returns: navigation loading → `error` → empty → data. Copy is Indonesian, honest, and offers the next step (reload, change search).

## Dynamic routes

`pages/produk/[slug]/index.page.tsx` — same convention; read `params.slug` in `getServerSideProps`.

## Checkout / order pages (planned)

- No third-party scripts
- Guest order token never in query string; rely on `Referrer-Policy: no-referrer`
- Totals come from the API, never computed only on the client
