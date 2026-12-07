export interface PreviewMapping {
  /** Slug produk di toko (halaman `/p/<slug>`); boleh diganti kapan saja. */
  slug: string
  /** Kunci komponen preview di `registry.ts` (sama dengan nama foldernya). Tidak ikut berubah saat slug diganti. */
  preview: string
}

// Satu-satunya tempat yang menghubungkan slug produk ke komponen preview kustom.
// Produk ditampilkan dengan preview hanya bila slug-nya ada di sini DAN produknya bertanda `hasCustomization`.
// Slug diganti (rename di dashboard)? Ubah `slug` di baris yang sesuai; `preview` tetap.
export const PREVIEW_MAPPINGS: PreviewMapping[] = [
  { slug: 'clicker-keychain', preview: 'clicker-keychain' },
  { slug: 'character-keychain', preview: 'character-keychain' },
  { slug: 'name-keychain', preview: 'name-keychain' },
]
