export interface CartItemOption {
  label: string
  value: string
  /** Warna swatch bila opsi berupa warna. */
  color?: string
}

export interface CartItem {
  id: string
  productSlug: string
  name: string
  /** Foto utama produk saat ditambahkan ke keranjang (opsional; barang lama tidak punya). */
  image?: string
  /** Ringkasan kustomisasi, misalnya teks yang dipesan. */
  summary: string
  options: CartItemOption[]
  /** Harga satuan dalam rupiah (bilangan bulat). Perkiraan; server menghitung ulang saat checkout. */
  unitPrice: number
  quantity: number
  addedAt: string
}
