export interface ProductPhoto {
  src: string
  alt: string
  /** Foto contoh sementara (bukan foto produk sebenarnya). */
  dummy?: boolean
}

/** Konfigurasi harga untuk produk yang bisa dikustomisasi; nilainya diisi dari dashboard. */
export interface ProductCustomization {
  /** Tambahan harga per karakter setelah karakter pertama (rupiah, bilangan bulat). */
  pricePerExtraCharacter: number
}

export type ProductAvailability = 'in_stock' | 'made_to_order' | 'sold_out'

export interface Product {
  slug: string
  name: string
  /** Judul untuk SEO dan H1; memakai `name` bila kosong. */
  seoTitle?: string
  description: string
  /** Harga mulai dalam rupiah (bilangan bulat). */
  price: number
  availability: ProductAvailability
  /** Lama produksi (hari) untuk produk yang dicetak sesuai pesanan. */
  productionDays: number
  /** Bila true dan slug terdaftar di registry preview, tampil komponen kustom; selain itu carousel foto. */
  hasCustomization: boolean
  customization?: ProductCustomization
  photos: ProductPhoto[]
}

/** Filament yang tersedia (warna + jenis), diisi admin di dashboard. */
export interface Filament {
  id: string
  name: string
  /** Warna heksadesimal huruf kecil, mis. `#f4f1ea`. */
  colorHex: string
  /** Jenis filament, mis. PLA atau PETG. */
  material: string
}

/** `design`: desain dari tautan bagikan (teks, font, warna); kosong = desain bawaan. */
export interface CustomizerProps { product: Product; filaments: Filament[]; design?: Record<string, string> }
export interface ProductPageProps { product: Product; filaments: Filament[]; design?: Record<string, string>; ogImage?: string; ogTitle?: string }
