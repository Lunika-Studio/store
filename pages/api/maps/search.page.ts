import { createHash } from 'node:crypto'
import type { NextApiRequest, NextApiResponse } from 'next'
import type { MapPlace } from '@/types/maps'
import { parseMapPlaces } from '@/utils/maps'

const CACHE_TTL = 60 * 60 * 1000
const cache = new Map<string, { places: MapPlace[]; expires: number }>()
// Satu pencarian baru per detik untuk tiap pengunjung (bukan untuk semua orang sekaligus). Per instance serverless; lapisan platform (Vercel Firewall) melengkapinya.
const lastByClient = new Map<string, number>()
const clientOf = (req: NextApiRequest) => {
  const forwarded = req.headers['x-vercel-forwarded-for'] ?? req.headers['x-forwarded-for']
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded
  return (raw ?? req.socket.remoteAddress ?? 'unknown').split(',')[0].trim()
}

export const config = { api: { bodyParser: { sizeLimit: '1kb' } } }

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ error: { message: 'Metode tidak didukung.' } })
    return
  }
  const query = typeof req.body?.search === 'string' ? req.body.search.trim().replace(/\s+/g, ' ') : ''
  if (query.length < 4 || query.length > 160) {
    res.status(400).json({ error: { message: 'Isi nama jalan atau tempat, 4–160 karakter.' } })
    return
  }

  // Kata pencarian tidak ditaruh di URL toko atau disimpan sebagai kunci cache teks biasa.
  const key = createHash('sha256').update(query.toLowerCase()).digest('hex')
  const saved = cache.get(key)
  if (saved && saved.expires > Date.now()) {
    res.status(200).json({ places: saved.places })
    return
  }
  const client = clientOf(req)
  if (Date.now() - (lastByClient.get(client) ?? 0) < 1000) {
    res.setHeader('Retry-After', '1')
    res.status(429).json({ error: { message: 'Tunggu sebentar sebelum mencari lagi.' } })
    return
  }
  if (lastByClient.size >= 5000) lastByClient.clear()
  lastByClient.set(client, Date.now())

  try {
    const url = new URL(process.env.PHOTON_API_URL || 'https://photon.komoot.io/api/')
    url.searchParams.set('q', query)
    url.searchParams.set('countrycode', 'ID')
    url.searchParams.set('limit', '5')
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'LunikaStore/1.0 (https://lunikastudio.com)' },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) throw new Error('Geocoder unavailable')
    const places = parseMapPlaces(await response.json())
    if (cache.size >= 200) cache.delete(cache.keys().next().value!)
    cache.set(key, { places, expires: Date.now() + CACHE_TTL })
    res.status(200).json({ places })
  } catch {
    res.status(502).json({ error: { message: 'Pencarian tempat belum tersedia. Coba lagi atau tandai langsung di peta.' } })
  }
}

export default handler
