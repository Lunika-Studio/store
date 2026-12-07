import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowLeft, ImageOff, Minus, Plus, Trash2 } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ROUTES } from '@/constants/url'
import { useCart } from '@/hooks/useCart'
import type { CartItem } from '@/types/cart'
import { CART_MAX_QUANTITY, cartCount, cartTotal, removeCartItem, updateCartQuantity } from '@/utils/cart'
import { saveCheckoutSelection } from '@/utils/checkout'
import { formatCurrency } from '@/utils/number'

interface CartRowProps { item: CartItem; checked: boolean; onToggle: (id: string) => void }

const CartRow = ({ item, checked, onToggle }: CartRowProps) => {
  const image = item.previewImage || item.image
  const change = useCallback((quantity: number) => {
    if (!updateCartQuantity(item.id, quantity)) toast.error('Keranjang belum bisa diperbarui. Periksa pengaturan penyimpanan browser.')
  }, [item.id])
  const remove = useCallback(() => {
    if (removeCartItem(item.id)) toast.success('Barang dihapus dari keranjang.')
    else toast.error('Barang belum bisa dihapus. Periksa pengaturan penyimpanan browser.')
  }, [item.id])
  return <li className="grid gap-2 rounded-md border bg-card p-3">
    <div className="flex items-start gap-2">
      {/* Kotak centang di pojok kiri atas kartu; area ketuk 44px meluber ke tepi kartu lewat margin negatif. */}
      <label className="-mt-3 -mb-3 -ml-3 -mr-1 grid size-11 shrink-0 cursor-pointer place-items-center">
        <Checkbox className="size-5" checked={checked} onCheckedChange={() => onToggle(item.id)} aria-label={`Pilih ${item.name} untuk checkout`} />
      </label>
      {image
        ? <img className={item.previewImage ? 'h-28 w-20 shrink-0 rounded-md border bg-secondary object-contain p-1' : 'size-16 shrink-0 rounded-md border bg-secondary object-cover'} src={image} alt={item.previewImage ? `Tampilan 3D ${item.name}, ${item.summary}` : ''} width={item.previewImage ? 80 : 64} height={item.previewImage ? 112 : 64} loading="lazy" />
        : <span className="grid size-16 shrink-0 place-items-center rounded-md border bg-secondary text-muted-foreground" aria-hidden="true"><ImageOff className="size-5" /></span>}
      <div className="min-w-0 flex-1">
        <p className="font-bold wrap-anywhere">{item.name}</p>
        {item.summary && <p className="text-sm text-muted-foreground wrap-anywhere">{item.summary}</p>}
      </div>
      {/* Hapus di pojok kanan atas kartu, jauh dari tombol jumlah supaya tidak salah ketuk. */}
      <Button className="-mt-1 -mr-1 size-8 shrink-0 [&_svg:not([class*='size-'])]:size-4" size="icon" variant="destructive" onClick={remove} aria-label={`Hapus ${item.name} dari keranjang`} title="Hapus"><Trash2 aria-hidden="true" /></Button>
    </div>
    <ul className="grid gap-0.5 text-sm text-muted-foreground" aria-label="Pilihan">
      {item.options.map(option => <li key={option.label} className="flex items-center gap-1.5">
        {option.color && <span className="size-3.5 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: option.color }} aria-hidden="true" />}
        <span className="wrap-anywhere">{option.label}: {option.value}</span>
      </li>)}
    </ul>
    <div className="flex items-center justify-between gap-2">
      <p className="font-bold">{formatCurrency(item.unitPrice * item.quantity)}</p>
      <div className="flex items-center gap-1" role="group" aria-label={`Jumlah ${item.name}`}>
        <Button className="size-8 [&_svg:not([class*='size-'])]:size-4" size="icon" variant="outline" onClick={() => change(item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Kurangi jumlah"><Minus aria-hidden="true" /></Button>
        <span className="min-w-6 text-center text-sm font-medium" aria-live="polite">{item.quantity}</span>
        <Button className="size-8 [&_svg:not([class*='size-'])]:size-4" size="icon" variant="outline" onClick={() => change(item.quantity + 1)} disabled={item.quantity >= CART_MAX_QUANTITY} aria-label="Tambah jumlah"><Plus aria-hidden="true" /></Button>
      </div>
    </div>
  </li>
}

// Kembali ke halaman sebelumnya (biasanya produk); bila keranjang dibuka langsung, ke beranda.
const BackButton = () => {
  const router = useRouter()
  const goBack = useCallback(() => {
    if (window.history.length > 1) router.back()
    else void router.push(ROUTES.HOME)
  }, [router])
  return <Button className="size-11 shrink-0 rounded-full shadow-md" size="icon" variant="outline" onClick={goBack} aria-label="Kembali" title="Kembali"><ArrowLeft aria-hidden="true" /></Button>
}

const PageContent = ({ checkoutOpen }: { checkoutOpen: boolean }) => {
  const items = useCart()
  const [unchecked, setUnchecked] = useState<Set<string>>(new Set())
  const hasItems = items.length > 0
  // Semua barang terpilih secara bawaan; yang dibatalkan dicatat saja, jadi barang baru otomatis ikut terpilih.
  const selected = useMemo(() => items.filter(item => !unchecked.has(item.id)), [items, unchecked])
  const allSelected = hasItems && selected.length === items.length
  const toggle = useCallback((id: string) => setUnchecked(current => {
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  }), [])
  const toggleAll = useCallback(() => setUnchecked(allSelected ? new Set(items.map(item => item.id)) : new Set()), [allSelected, items])
  const router = useRouter()
  const checkout = useCallback(() => {
    if (!checkoutOpen) {
      toast.error('Checkout sedang ditutup. Coba lagi nanti.')
      return
    }
    if (!saveCheckoutSelection(selected.map(item => item.id))) {
      toast.error('Pilihan belum bisa disimpan. Periksa pengaturan penyimpanan browser.')
      return
    }
    void router.push(ROUTES.CHECKOUT)
  }, [router, selected, checkoutOpen])

  return <section className={hasItems ? 'pt-4 pb-28' : 'pt-4 pb-4'}>
    <div className="flex items-center gap-3">
      <BackButton />
      <h1 className="text-2xl font-extrabold tracking-tight">Keranjang</h1>
    </div>
    {!hasItems && <div className="mt-4 rounded-[8px_32px_8px_8px] bg-card p-6">
      <p className="text-muted-foreground">Keranjang masih kosong. Pilih produk dulu.</p>
      <Button asChild className="mt-4 h-11"><Link href={ROUTES.HOME}>Lihat produk</Link></Button>
    </div>}
    {hasItems && <>
      {!checkoutOpen && <p role="status" className="mt-4 rounded-md border bg-card p-3 text-sm">Checkout sedang ditutup. Barang di keranjang tetap tersimpan, silakan kembali lagi nanti.</p>}
      <ul className="mt-4 grid gap-2" aria-label="Isi keranjang">{items.map(item => <CartRow key={item.id} item={item} checked={!unchecked.has(item.id)} onToggle={toggle} />)}</ul>
      {/* Bilah bawah mengambang: pilih semua, total barang terpilih, dan tombol checkout, selalu terlihat walau isi keranjang panjang. */}
      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[700px] -translate-x-1/2 border-t bg-background pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-3 px-4 py-3">
          <label className="-ml-3 flex min-h-11 shrink-0 cursor-pointer items-center gap-2 pl-3 pr-1 text-sm">
            <Checkbox className="size-5" checked={allSelected ? true : selected.length === 0 ? false : 'indeterminate'} onCheckedChange={toggleAll} aria-label="Pilih semua barang" />
            Semua
          </label>
          <div className="ml-auto min-w-0 text-right leading-tight">
            <p className="text-xs text-muted-foreground">Total · {cartCount(selected)} barang</p>
            <p className="truncate text-lg font-extrabold" aria-live="polite">{formatCurrency(cartTotal(selected))}</p>
          </div>
          <Button className="h-12 shrink-0 px-4" onClick={checkout} disabled={selected.length === 0 || !checkoutOpen}>{checkoutOpen ? 'Checkout' : 'Ditutup'}</Button>
        </div>
      </div>
    </>}
  </section>
}

export default PageContent
