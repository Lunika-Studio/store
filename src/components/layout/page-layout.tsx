import type { ReactNode } from 'react'
import Link from 'next/link'
import { ROUTES } from '@/constants/url'

const PageLayout = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto min-h-dvh max-w-[700px] bg-background pb-[calc(74px+env(safe-area-inset-bottom))]">
    <a className="absolute -top-24 left-3 z-10 bg-background p-3 focus:top-3" href="#konten">Lewati ke konten</a>
    <header className="flex items-center justify-between gap-4 bg-[#fdf6ee] px-[22px] py-4 min-[580px]:px-8">
      <Link className="inline-flex min-h-11 shrink-0 rounded-sm hover:opacity-80 active:translate-y-px" href={ROUTES.HOME} aria-label="Lunika Studio, beranda"><img src="/brand/lunika-horizontal-header.png" alt="Lunika Studio" width={1420} height={430} className="h-auto w-40 min-[580px]:w-48" fetchPriority="high" /></Link>
      <span className="max-w-22 text-right text-xs text-muted-foreground min-[580px]:max-w-none">Dicetak untuk keseharian.</span>
    </header>
    <main id="konten" tabIndex={-1} className="px-[22px] pb-5 min-[580px]:px-8">{children}</main>
    <nav className="fixed bottom-0 left-1/2 flex w-full max-w-[700px] -translate-x-1/2 justify-center gap-3.5 border-t bg-background px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]" aria-label="Navigasi utama">
      <Link className="min-h-11 min-w-27.5 rounded-md px-3.5 py-2 text-center underline hover:bg-secondary active:translate-y-px" href={ROUTES.HOME}>Beranda</Link>
      <Link className="min-h-11 min-w-27.5 rounded-md px-3.5 py-2 text-center underline hover:bg-secondary active:translate-y-px" href={ROUTES.PRODUCTS}>Katalog</Link>
    </nav>
  </div>
)

export default PageLayout
