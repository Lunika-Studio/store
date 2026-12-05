import type { CatalogProduct } from '@/types/catalog'

export const productAvailability = (product: CatalogProduct): string => {
  if (product.availability === 'made_to_order') return `Dicetak sesuai pesanan · ${product.productionDays} hari`
  if (product.availability === 'sold_out') return 'Stok habis'
  return 'Tersedia'
}
