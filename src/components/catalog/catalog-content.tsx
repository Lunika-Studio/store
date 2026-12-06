import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ROUTES } from '@/constants/url'
import type { CatalogFilters, CatalogResponse } from '@/types/catalog'
import { catalogHref } from '@/utils/catalog'
import { formatCurrency } from '@/utils/number'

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
    <h2 className="mb-3 text-xl leading-snug font-bold tracking-tight">{hasFilter ? 'Belum ada produk yang cocok' : 'Rak Lunika sedang disiapkan'}</h2>
    <p className="max-w-[44ch] text-muted-foreground">{hasFilter ? 'Coba kata kunci lain atau lihat semua produk.' : 'Produk akan tampil di sini setelah koleksi pertama tersedia.'}</p>
    {hasFilter && <Button className="mt-5 h-12 px-5" asChild><Link href={ROUTES.PRODUCTS}>Lihat semua produk</Link></Button>}
  </section>

  if (catalog.products.length) inventory = <section aria-label="Daftar produk" className="grid grid-cols-2 gap-3 min-[580px]:grid-cols-3">
    {catalog.products.map(product => <Card className="relative h-full gap-0 overflow-hidden rounded-md py-0 shadow-none has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50" key={product.id}>
      {product.imageUrl ? <img className="aspect-square h-auto w-full bg-secondary object-cover" src={product.imageUrl} alt="" width={320} height={320} loading="lazy" /> : <div className="grid aspect-square place-items-center bg-secondary p-4 text-center text-sm text-muted-foreground">Foto produk belum tersedia</div>}
      <CardContent className="flex flex-1 flex-col gap-2 p-3">
        <h2 className="line-clamp-2 flex-1 text-sm leading-5 font-semibold wrap-anywhere">{product.name}</h2>
        <p className="leading-tight"><span className="block text-xs text-muted-foreground">Mulai dari</span><span className="text-base font-bold">{formatCurrency(product.priceFrom)}</span></p>
        {/* Tautan meregang ke seluruh kartu (kartu utuh bisa diketuk, tombol tetap satu-satunya tautan). Tanpa transform saat ditekan: transform menjadikan tombol acuan posisi lapisan ini sehingga lapisan menyusut dan ketukan di foto gagal. */}
        <Button className="mt-auto h-11 w-full after:absolute after:inset-0 active:translate-none" asChild><Link href={ROUTES.PRODUCT(product.slug)} aria-label={`Lihat ${product.name}`}>Lihat</Link></Button>
      </CardContent>
    </Card>)}
  </section>

  return <div aria-busy={isLoading}>
    {catalog.categories.length > 0 && <nav className="-mx-[22px] my-4 flex gap-2 overflow-x-auto px-[22px] pb-1 min-[580px]:-mx-8 min-[580px]:px-8 [&_a]:shrink-0" aria-label="Kategori produk">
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
