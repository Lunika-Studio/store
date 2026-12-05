import type { ReactNode } from 'react'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/useCart'
import { cartCount } from '@/utils/cart'
import { ROUTES } from '@/constants/url'

interface PageLayoutProps {
  children: ReactNode
  /** Sembunyikan navigasi bawah bila halaman punya bilah bawah sendiri. */
  hideNav?: boolean
}

const PageLayout = ({ children, hideNav = false }: PageLayoutProps) => {
  const count = cartCount(useCart())
  return (
  <div className={`mx-auto min-h-dvh max-w-[700px] bg-background ${hideNav ? '' : 'pb-[calc(74px+env(safe-area-inset-bottom))]'}`}>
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
    <main id="konten" tabIndex={-1} className={hideNav ? 'px-[22px] min-[580px]:px-8' : 'px-[22px] pb-5 min-[580px]:px-8'}>{children}</main>
    {!hideNav && <nav className="fixed bottom-0 left-1/2 flex w-full max-w-[700px] -translate-x-1/2 justify-center gap-3.5 border-t bg-background px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]" aria-label="Navigasi utama">
      <Link className="min-h-11 min-w-27.5 rounded-md px-3.5 py-2 text-center underline hover:bg-secondary active:translate-y-px" href={ROUTES.HOME}>Beranda</Link>
      <Link className="min-h-11 min-w-27.5 rounded-md px-3.5 py-2 text-center underline hover:bg-secondary active:translate-y-px" href={ROUTES.PRODUCTS}>Katalog</Link>
    </nav>}
  </div>
  )
}

export default PageLayout
