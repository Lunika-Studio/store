import type { ReactNode } from 'react'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/useCart'
import { cartCount } from '@/utils/cart'
import { ROUTES } from '@/constants/url'

interface PageLayoutProps {
  children: ReactNode
  /** Halaman yang mengisi seluruh layar dengan bilah bawah sendiri (halaman produk): tanpa jarak bawah. */
  flush?: boolean
}

const PageLayout = ({ children, flush = false }: PageLayoutProps) => {
  const count = cartCount(useCart())
  return (
  <div className="mx-auto min-h-dvh max-w-[700px] bg-background">
    <a className="absolute -top-24 left-3 z-10 bg-background p-3 focus:top-3" href="#konten">Lewati ke konten</a>
    <header id="site-header" className="flex items-center justify-between gap-4 bg-[#fdf6ee] px-[22px] py-4 min-[580px]:px-8">
      <Link className="inline-flex min-h-11 shrink-0 rounded-sm hover:opacity-80 active:translate-y-px" href={ROUTES.HOME} aria-label="Lunika Studio, beranda"><img src="/brand/lunika-horizontal-header.png" alt="Lunika Studio" width={1420} height={430} className="h-auto w-40 min-[580px]:w-48" fetchPriority="high" /></Link>
      <Button asChild className="relative size-11 shrink-0" size="icon" variant="ghost">
        <Link href={ROUTES.CART} aria-label={count > 0 ? `Keranjang, ${count} barang` : 'Keranjang'} title="Keranjang">
          <ShoppingCart aria-hidden="true" className="size-6" />
          {count > 0 && <span className="absolute top-0 right-0 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-xs leading-5 font-bold text-primary-foreground">{count}</span>}
        </Link>
      </Button>
    </header>
    <main id="konten" tabIndex={-1} className={flush ? 'px-[22px] min-[580px]:px-8' : 'px-[22px] pb-8 min-[580px]:px-8'}>{children}</main>
  </div>
  )
}

export default PageLayout
