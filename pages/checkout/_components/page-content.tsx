import TurnstileWidget from './turnstile'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowLeft, ImageOff } from 'lucide-react'
import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/url'
import { formatCurrency, formatDuration } from '@/utils/number'
import { usePageContext } from '../_context'
import AddressSection from './address-section'
import ShippingSection from './shipping-section'

const BackButton = () => {
  const router = useRouter()
  const goBack = useCallback(() => {
    if (window.history.length > 1) router.back()
    else void router.push(ROUTES.CART)
  }, [router])
  return <Button className="size-11 shrink-0 rounded-full shadow-md" size="icon" variant="outline" onClick={goBack} aria-label="Kembali" title="Kembali"><ArrowLeft aria-hidden="true" /></Button>
}

const OrderSection = () => {
  const { items, count } = usePageContext()
  return <section aria-labelledby="pesanan-judul">
    <h2 className="mb-3 flex items-baseline justify-between text-sm font-bold tracking-wide text-muted-foreground uppercase" id="pesanan-judul">Pesananmu<span className="font-normal normal-case">{count} barang</span></h2>
    <ul className="grid gap-2">
      {items.map(item => <li key={item.id} className="flex items-start gap-3 rounded-md border bg-card p-3">
        {item.previewImage || item.image
          ? <img className="size-12 shrink-0 rounded-lg border bg-secondary object-cover" src={item.previewImage || item.image} alt="" width={48} height={48} loading="lazy" />
          : <span className="grid size-12 shrink-0 place-items-center rounded-lg border bg-secondary text-muted-foreground" aria-hidden="true"><ImageOff className="size-4" /></span>}
        <div className="min-w-0 flex-1">
          <p className="font-bold wrap-anywhere">{item.name}</p>
          {item.summary && <p className="text-sm text-muted-foreground wrap-anywhere">{item.summary}</p>}
          <p className="text-sm text-muted-foreground">{item.quantity} × {formatCurrency(item.unitPrice)}</p>
        </div>
        <p className="shrink-0 font-bold">{formatCurrency(item.unitPrice * item.quantity)}</p>
      </li>)}
    </ul>
  </section>
}

const SummarySection = () => {
  const { subtotal, shipping, total, shop } = usePageContext()
  const codeText = shop ? `Kode unik Rp 1–${shop.uniqueCodeMax}` : 'Kode unik'
  const deadline = shop ? `dalam ${formatDuration(shop.paymentWindowSeconds)}` : 'sebelum batas waktu pembayaran'
  return <section aria-labelledby="ringkasan-judul" className="rounded-md border bg-card p-3">
    <h2 className="mb-2 text-sm font-bold tracking-wide text-muted-foreground uppercase" id="ringkasan-judul">Ringkasan</h2>
    <dl className="grid gap-1 text-sm">
      <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Subtotal barang</dt><dd>{formatCurrency(subtotal)}</dd></div>
      <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Ongkos kirim</dt><dd>{shipping === null ? 'Pilih ekspedisi dulu' : formatCurrency(shipping)}</dd></div>
      <div className="mt-1 flex justify-between gap-3 border-t pt-2 text-base font-bold"><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
    </dl>
    <p className="mt-2 text-xs text-muted-foreground">Bayar dengan QRIS. {codeText} akan ditambahkan saat pesanan dibuat. Selesaikan pembayaran {deadline}.</p>
  </section>
}

const PageContent = () => {
  const { hydrated, items, address, editingAddress, total, canOrder, isPlacingOrder, placeOrder, count, setCaptchaToken, registerCaptchaReset, captchaPending } = usePageContext()
  const empty = hydrated && items.length === 0
  return <section className={empty ? 'pt-4 pb-4' : 'pt-4 pb-28'}>
    <div className="flex items-center gap-3">
      <BackButton />
      <h1 className="text-2xl font-extrabold tracking-tight">Checkout</h1>
    </div>
    {!hydrated && <p className="mt-6 text-muted-foreground" role="status">Memuat…</p>}
    {empty && <div className="mt-4 rounded-[8px_32px_8px_8px] bg-card p-6">
      <p className="text-muted-foreground">Belum ada barang yang dipilih. Pilih barang di keranjang dulu.</p>
      <Button asChild className="mt-4 h-11"><Link href={ROUTES.CART}>Ke keranjang</Link></Button>
    </div>}
    {hydrated && !empty && <div className="mt-5 grid gap-6">
      <AddressSection />
      {address && !editingAddress && <ShippingSection />}
      <OrderSection />
      <SummarySection />
      <TurnstileWidget onToken={setCaptchaToken} registerReset={registerCaptchaReset} />
    </div>}
    {hydrated && !empty && <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[700px] -translate-x-1/2 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <p className="leading-tight"><span className="block text-xs text-muted-foreground">Total · {count} barang</span><span className="text-xl font-extrabold" aria-live="polite">{formatCurrency(total)}</span></p>
        <Button className="h-12 px-5" onClick={placeOrder} disabled={!canOrder}>{isPlacingOrder ? 'Membuat pesanan…' : captchaPending && address ? 'Memverifikasi…' : 'Buat pesanan'}</Button>
      </div>
    </div>}
  </section>
}

export default PageContent
