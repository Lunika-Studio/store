/** Bahan yang dibagikan dari halaman produk. Dengan `design`, dibuatkan tautan pendek dan gambar; tanpa itu, `url` dibagikan apa adanya. */
export interface ShareDraft {
  title: string
  /** Nama produk polos untuk pesan umum (tanpa teks desain). */
  productName?: string
  /** Gambar kartu: tangkapan 3D (data URL) atau foto produk. */
  image?: string
  design?: { slug: string; params: Record<string, string> }
  url?: string
}

export interface SharedDesign {
  id: string
  productSlug: string
  design: Record<string, string>
  imageUrl: string | null
}
