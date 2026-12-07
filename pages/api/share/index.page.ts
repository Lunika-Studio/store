import axios from 'axios'
import type { NextApiRequest, NextApiResponse } from 'next'
import Post from 'api/post'
import { clientHeaders } from 'api/client-headers'

// Gambar tangkapan 3D (JPEG ±100 KB) ikut di badan permintaan; batas di sini sedikit di atas batas API.
export const config = { api: { bodyParser: { sizeLimit: '600kb' } } }

const sameOrigin = (req: NextApiRequest) => {
  if (!req.headers.origin) return true
  try {
    return new URL(req.headers.origin).host === req.headers.host
  } catch {
    return false
  }
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).end()
    return
  }
  if (!sameOrigin(req)) {
    res.status(403).end()
    return
  }
  const { productSlug, design, image } = req.body ?? {}
  try {
    const result = await Post<{ id: string }>({ endpoint: '/v1/shared-designs', body: { productSlug, design, ...(typeof image === 'string' ? { image } : {}) }, headers: clientHeaders(req) })
    res.status(200).json({ id: result.id })
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 0 : 0
    if (status === 429) {
      res.status(429).json({ error: { message: 'Terlalu banyak tautan dibagikan. Coba lagi nanti.' } })
      return
    }
    res.status(status >= 400 && status < 500 ? 400 : 502).json({ error: { message: 'Tautan belum bisa dibuat. Coba lagi.' } })
  }
}

export default handler
