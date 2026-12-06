import type { Product } from '@/types/product'

// Harga dalam rupiah (bilangan bulat). Harga dasar produk mencakup karakter pertama; tiap karakter berikutnya menambah
// `pricePerExtraCharacter` (diatur dari dashboard). Spasi tidak dihitung. Perkiraan di browser saja: server menghitung ulang saat checkout.
export const nameKeychainPrice = (product: Product, text: string) => {
  const count = text.replace(/ /g, '').length
  if (count < 1) return 0
  return product.price + (product.customization?.pricePerExtraCharacter ?? 0) * (count - 1)
}
