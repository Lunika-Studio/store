import { useEffect, useState } from 'react'
import { createSharedDesign } from '@/services/share'
import type { ShareDraft } from '@/types/share'
import { designUrl } from '@/utils/share-design'

export type ShareLinkState = { status: 'idle' | 'loading' } | { status: 'ready'; url: string; /** Id tautan pendek; kosong bila memakai tautan panjang. */ id?: string }

// Membuat tautan pendek (/d/<id>) untuk desain; bila gagal, jatuh ke tautan panjang ber-parameter yang tetap membuka desain yang sama.
export const useShareLink = (draft: ShareDraft | null): ShareLinkState => {
  const [state, setState] = useState<ShareLinkState>({ status: 'idle' })

  useEffect(() => {
    if (!draft) {
      setState({ status: 'idle' })
      return
    }
    const { design } = draft
    if (!design) {
      setState({ status: 'ready', url: draft.url ?? window.location.href })
      return
    }
    let cancelled = false
    setState({ status: 'loading' })
    const run = async () => {
      const image = draft.image?.startsWith('data:image/') ? draft.image : undefined
      const result = await createSharedDesign({ productSlug: design.slug, design: design.params, image })
      if (cancelled) return
      setState(result.data ? { status: 'ready', url: `${window.location.origin}/d/${result.data.id}`, id: result.data.id } : { status: 'ready', url: designUrl(design.slug, design.params) })
    }
    void run()
    return () => { cancelled = true }
  }, [draft])

  return state
}
