import CatalogContent from '@/components/catalog/catalog-content'
import { usePageContext } from '../_context'

const PageContent = () => {
  const catalog = usePageContext()
  return <>
    <h1 className="sr-only">Lunika Studio, produk 3D printing</h1>
    <CatalogContent {...catalog} />
  </>
}
export default PageContent
