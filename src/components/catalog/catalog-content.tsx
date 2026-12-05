import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/url'
import type { CatalogFilters, CatalogResponse } from '@/types/catalog'
import { catalogHref } from '@/utils/catalog'
import { formatCurrency } from '@/utils/number'
import { productAvailability } from '@/utils/product'

interface CatalogContentProps { catalog: CatalogResponse | null; error: string; filters: CatalogFilters; isLoading: boolean }

const CatalogContent = ({ catalog, error, filters, isLoading }: CatalogContentProps) => {
  if (isLoading) return <p className="min-h-44 py-7 text-muted-foreground" role="status">Memuat produk…</p>
  if (error || !catalog) return <section className="my-6 rounded-[22px_6px_22px_6px] bg-secondary px-6 py-7" aria-labelledby="catalog-error">
    <h2 className="mb-3 text-xl leading-snug font-bold tracking-tight" id="catalog-error">Katalog belum bisa dibuka</h2>
    <p className="mb-5 max-w-[44ch] text-muted-foreground">{error || 'Silakan coba lagi beberapa saat lagi.'}</p>
    <Button className="h-12 px-5" asChild><Link href={catalogHref(filters)}>Coba lagi</Link></Button>
  </section>

  const hasFilter = Boolean(filters.search || filters.category)
  let inventory = <section className="my-6 rounded-[22px_6px_22px_6px] bg-secondary px-6 py-7">
    <h2 className="mb-3 text-xl leading-snug font-bold tracking-tight">{hasFilter ? 'Belum ada produk yang cocok' : 'Rak Lulika sedang disiapkan'}</h2>
    <p className="max-w-[44ch] text-muted-foreground">{hasFilter ? 'Coba kata kunci lain atau lihat semua produk.' : 'Produk akan tampil di sini setelah koleksi pertama tersedia.'}</p>
    {hasFilter && <Button className="mt-5 h-12 px-5" asChild><Link href={ROUTES.PRODUCTS}>Lihat semua produk</Link></Button>}
  </section>

  if (catalog.products.length) inventory = <section aria-label="Daftar produk" className="grid grid-cols-1 gap-x-4.5 gap-y-7 min-[380px]:grid-cols-2">
    {catalog.products.map(product => <article className="min-w-0" key={product.id}>
      {product.imageUrl ? <img className="aspect-square h-auto w-full rounded-md bg-secondary object-cover" src={product.imageUrl} alt={product.name} width={320} height={320} loading="lazy" /> : <div className="grid aspect-square place-items-center rounded-md bg-secondary p-5 text-center text-muted-foreground">Foto produk belum tersedia</div>}
      <h2 className="mt-3 mb-1 text-base font-bold wrap-anywhere">{product.name}</h2>
      <p className="mb-1 font-semibold">Mulai {formatCurrency(product.priceFrom)}</p>
      <p className="mb-1 text-sm text-muted-foreground">{productAvailability(product)}</p>
      <p className="text-sm text-muted-foreground">Detail dan pemesanan segera tersedia.</p>
    </article>)}
  </section>

  return <div aria-busy={isLoading}>
    {catalog.categories.length > 0 && <nav className="my-5 flex flex-wrap gap-2.5" aria-label="Kategori produk">
      <Button className="h-11" variant={!filters.category ? 'secondary' : 'outline'} asChild><Link aria-current={!filters.category ? 'page' : undefined} href={catalogHref({ ...filters, category: '', page: 1 })}>Semua</Link></Button>
      {catalog.categories.map(item => <Button key={item.id} className="h-11" variant={filters.category === item.id ? 'secondary' : 'outline'} asChild><Link aria-current={filters.category === item.id ? 'page' : undefined} href={catalogHref({ ...filters, category: item.id, page: 1 })}>{item.name}</Link></Button>)}
    </nav>}
    {inventory}
    <nav aria-label="Halaman produk" className="my-5 flex flex-wrap gap-2.5">
      {filters.page > 1 && <Button className="h-12" variant="outline" asChild><Link href={catalogHref({ ...filters, page: filters.page - 1 })}>Sebelumnya</Link></Button>}
      {catalog.hasMore && <Button className="h-12" asChild><Link href={catalogHref({ ...filters, page: filters.page + 1 })}>Berikutnya</Link></Button>}
    </nav>
  </div>
}

export default CatalogContent
