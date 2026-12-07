import type { ShopSettings } from '@/types/shop'

/** Mode maintenance hanya berlaku di produksi. Preview Vercel (dev) dan lokal mengabaikannya karena memakai database yang sama. */
export const isMaintenanceActive = (settings: ShopSettings | null): boolean => {
  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview') return false
  return settings?.maintenance === true
}

/** Saat maintenance, halaman toko selain beranda dan halaman pesanan dialihkan ke beranda (yang menampilkan Coming Soon). */
export const MAINTENANCE_REDIRECT = { redirect: { destination: '/', permanent: false } } as const
