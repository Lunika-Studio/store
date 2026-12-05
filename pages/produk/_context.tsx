import { createContext, useContext, type ReactNode } from 'react'
import { useCatalog } from '@/hooks/useCatalog'
import type { CatalogPageProps } from '@/types/catalog'

const PageContext = createContext<ReturnType<typeof useCatalog> | null>(null)
const PageContextProvider = ({ children, ...props }: CatalogPageProps & { children: ReactNode }) => {
  const value = useCatalog(props)
  return <PageContext.Provider value={value}>{children}</PageContext.Provider>
}
export const usePageContext = () => {
  const context = useContext(PageContext)
  if (!context) throw new Error('usePageContext requires the catalog provider')
  return context
}
export default PageContextProvider
