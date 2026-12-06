import CatalogContent from '@/components/catalog/catalog-content'
import { usePageContext } from '../_context'

const PageContent = () => {
  const context = usePageContext()
  return <>
    <h1 className="sr-only">Katalog Lunika</h1>
    {context.navigationError && <p role="alert" className="text-destructive">{context.navigationError}</p>}
    <CatalogContent {...context} />
  </>
}
export default PageContent
