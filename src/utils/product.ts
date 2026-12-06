import type { ProductAvailability } from '@/types/product'

// Keterangan ketersediaan untuk detail produk (tidak ditampilkan di kartu katalog).
export const productAvailability = (product: { availability: ProductAvailability; productionDays: number }): string => {
  if (product.availability === 'made_to_order') return `Dicetak sesuai pesanan, produksi sekitar ${product.productionDays} hari.`
  if (product.availability === 'sold_out') return 'Stok habis.'
  return 'Tersedia.'
}
