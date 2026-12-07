import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { CustomizerProps } from '@/types/product'
import { PREVIEW_MAPPINGS } from './mapping'
import PreviewLoading from './shared/preview-loading'

// Komponen preview kustom, kuncinya nama preview (bukan slug produk; hubungan slug → preview ada di `mapping.ts`).
// Menambah preview baru: buat folder `preview/<nama>/` dengan default export `ComponentType<CustomizerProps>`,
// daftarkan di sini, lalu tambahkan baris di `mapping.ts`. `ssr: false` karena preview memakai WebGL.
const previews: Record<string, ComponentType<CustomizerProps>> = {
  'clicker-keychain': dynamic(() => import('./clicker-keychain'), { ssr: false, loading: PreviewLoading }),
  'character-keychain': dynamic(() => import('./character-keychain'), { ssr: false, loading: PreviewLoading }),
  'name-keychain': dynamic(() => import('./name-keychain'), { ssr: false, loading: PreviewLoading }),
}

export const getCustomizer = (slug: string): ComponentType<CustomizerProps> | null => {
  const mapping = PREVIEW_MAPPINGS.find(item => item.slug === slug)
  if (!mapping) return null
  const preview = previews[mapping.preview] ?? null
  if (!preview && process.env.NODE_ENV !== 'production') console.warn(`Preview "${mapping.preview}" ada di mapping.ts tetapi belum terdaftar di registry.ts.`)
  return preview
}
