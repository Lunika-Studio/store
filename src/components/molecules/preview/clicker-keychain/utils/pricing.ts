import type { Product } from '@/types/product'

// Harga dalam rupiah (bilangan bulat). Harga dasar produk mencakup karakter pertama; tiap karakter berikutnya
// menambah `pricePerExtraCharacter` (diatur dari dashboard). Perkiraan di browser saja: server menghitung ulang saat checkout.
export const clickerPrice = (product: Product, characterCount: number) => {
  if (characterCount < 1) return 0
  return product.price + (product.customization?.pricePerExtraCharacter ?? 0) * (characterCount - 1)
}
