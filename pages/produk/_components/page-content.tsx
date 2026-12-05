import CatalogContent from '@/components/catalog/catalog-content'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePageContext } from '../_context'

const PageContent = () => {
  const context = usePageContext()
  return <>
    <section className="pt-8"><h1 className="mb-5 text-[clamp(2rem,6vw,2.8rem)] leading-tight font-extrabold tracking-[-.05em]">Katalog Lulika</h1><p className="text-muted-foreground">Temukan bentuk yang pas untukmu.</p></section>
    <form action="/produk" className="my-7" onSubmit={context.handleSearch}>
      <Label htmlFor="search" className="mb-2 block">Cari produk</Label>
      <div className="flex gap-2.5"><Input className="h-12 bg-card text-base" id="search" type="search" name="search" value={context.search} onChange={event => context.setSearch(event.target.value)} maxLength={100} placeholder="Nama produk" /><Button className="h-12 px-5" type="submit" disabled={context.isLoading}>Cari</Button></div>
    </form>
    {context.navigationError && <p role="alert" className="text-destructive">{context.navigationError}</p>}
    <CatalogContent {...context} />
  </>
}
export default PageContent
