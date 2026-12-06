export interface NameFont {
  key: 'fredoka' | 'pacifico' | 'lobster' | 'anton' | 'bangers'
  label: string
  /** Berkas font (woff) di `public/fonts`. */
  file: string
  /** Nama family CSS untuk menampilkan label di pilihan font (didaftarkan di `main.css`). */
  family: string
}

// Semua font berlisensi SIL OFL (berkas lisensi ada di samping tiap woff).
export const NAME_FONTS: NameFont[] = [
  { key: 'fredoka', label: 'Bulat', file: '/fonts/fredoka-700.woff', family: 'Fredoka Name' },
  { key: 'pacifico', label: 'Tulisan tangan', file: '/fonts/pacifico-400.woff', family: 'Pacifico Name' },
  { key: 'lobster', label: 'Retro', file: '/fonts/lobster-400.woff', family: 'Lobster Name' },
  { key: 'anton', label: 'Tebal', file: '/fonts/anton-400.woff', family: 'Anton Name' },
  { key: 'bangers', label: 'Komik', file: '/fonts/bangers-400.woff', family: 'Bangers Name' },
]

export const DEFAULT_FONT_KEY = 'fredoka'
export const getNameFont = (key: string) => NAME_FONTS.find(font => font.key === key) ?? NAME_FONTS[0]
