import Link from 'next/link'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCallback } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/url'
import { useCart } from '@/hooks/useCart'
import type { CartItem } from '@/types/cart'
import { CART_MAX_QUANTITY, cartCount, cartTotal, removeCartItem, updateCartQuantity } from '@/utils/cart'
import { formatCurrency } from '@/utils/number'

const CartRow = ({ item }: { item: CartItem }) => {
  const change = useCallback((quantity: number) => {
    if (!updateCartQuantity(item.id, quantity)) toast.error('Keranjang belum bisa diperbarui. Periksa pengaturan penyimpanan browser.')
  }, [item.id])
  const remove = useCallback(() => {
    if (removeCartItem(item.id)) toast.success('Barang dihapus dari keranjang.')
    else toast.error('Barang belum bisa dihapus. Periksa pengaturan penyimpanan browser.')
  }, [item.id])
  return <li className="grid gap-3 border-t py-4 first:border-t-0">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="font-bold wrap-anywhere">{item.name}</p>
        {item.summary && <p className="text-sm text-muted-foreground wrap-anywhere">{item.summary}</p>}
      </div>
      <p className="shrink-0 font-bold">{formatCurrency(item.unitPrice * item.quantity)}</p>
    </div>
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground" aria-label="Pilihan">
      {item.options.map(option => <li key={option.label} className="flex items-center gap-1.5">
        {option.color && <span className="size-3.5 rounded-full border border-black/15" style={{ backgroundColor: option.color }} aria-hidden="true" />}
        {option.label}: {option.value}
      </li>)}
    </ul>
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2" role="group" aria-label={`Jumlah ${item.name}`}>
        <Button className="size-11" size="icon" variant="outline" onClick={() => change(item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Kurangi jumlah"><Minus aria-hidden="true" /></Button>
        <span className="min-w-8 text-center font-medium" aria-live="polite">{item.quantity}</span>
        <Button className="size-11" size="icon" variant="outline" onClick={() => change(item.quantity + 1)} disabled={item.quantity >= CART_MAX_QUANTITY} aria-label="Tambah jumlah"><Plus aria-hidden="true" /></Button>
      </div>
      <Button className="size-11" size="icon" variant="destructive" onClick={remove} aria-label={`Hapus ${item.name} dari keranjang`} title="Hapus"><Trash2 aria-hidden="true" /></Button>
    </div>
  </li>
}

const PageContent = () => {
  const items = useCart()
  const count = cartCount(items)
  return <section className="pt-6 pb-4">
    <h1 className="text-2xl font-extrabold tracking-tight">Keranjang</h1>
    {items.length === 0 && <div className="mt-4 rounded-[8px_32px_8px_8px] bg-card p-6">
      <p className="text-muted-foreground">Keranjang masih kosong. Pilih produk dulu.</p>
      <Button asChild className="mt-4 h-11"><Link href={ROUTES.PRODUCTS}>Lihat katalog</Link></Button>
    </div>}
    {items.length > 0 && <div className="mt-4 rounded-lg border bg-card p-5">
      <ul aria-label="Isi keranjang">{items.map(item => <CartRow key={item.id} item={item} />)}</ul>
      <div className="flex items-baseline justify-between gap-3 border-t pt-4">
        <p className="text-muted-foreground">Perkiraan total · {count} barang</p>
        <p className="text-xl font-extrabold">{formatCurrency(cartTotal(items))}</p>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Harga di sini perkiraan. Total yang harus dibayar dihitung ulang saat checkout. Checkout belum tersedia.</p>
    </div>}
  </section>
}

export default PageContent
