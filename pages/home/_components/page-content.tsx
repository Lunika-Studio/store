import { Search } from 'lucide-react'
import CatalogContent from '@/components/catalog/catalog-content'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ROUTES } from '@/constants/url'
import { usePageContext } from '../_context'

const PageContent = () => {
  const catalog = usePageContext()
  return <>
    <h1 className="sr-only">Lunika Studio, produk 3D printing</h1>
    {/* Formulir GET biasa ke katalog: pencarian bekerja tanpa JavaScript. */}
    <form action={ROUTES.PRODUCTS} className="mt-2.5 flex gap-2" role="search">
      <Label className="sr-only" htmlFor="home-search">Cari produk</Label>
      <Input className="h-12 bg-card text-base" id="home-search" type="search" name="search" maxLength={100} placeholder="Cari produk" autoComplete="off" />
      <Button className="size-12 shrink-0" type="submit" size="icon" variant="outline" aria-label="Cari"><Search aria-hidden="true" /></Button>
    </form>
    <CatalogContent {...catalog} />
  </>
}
export default PageContent
