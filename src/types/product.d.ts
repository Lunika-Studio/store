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

export interface Product {
  slug: string
  name: string
  /** Judul untuk SEO dan H1; memakai `name` bila kosong. */
  seoTitle?: string
  description: string
  /** Harga mulai dalam rupiah (bilangan bulat). */
  price: number
  /** Bila true dan slug terdaftar di registry preview, tampil komponen kustom; selain itu carousel foto. */
  hasCustomization: boolean
  customization?: ProductCustomization
  photos: ProductPhoto[]
}

export interface CustomizerProps { product: Product }
export interface ProductPageProps { product: Product }
