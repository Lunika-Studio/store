import type { NextApiRequest } from 'next'

/**
 * Meneruskan IP asli pembeli ke API Lunika. Browser tidak memanggil API langsung, jadi tanpa ini API hanya melihat satu IP (milik server toko)
 * dan pembatasan per pembeli tidak bisa bekerja. API hanya memercayai header ini bila secret bersamanya cocok; tanpa secret, header tidak dikirim.
 */
export const clientHeaders = (req: NextApiRequest): Record<string, string> => {
  const secret = process.env.PROXY_SHARED_SECRET
  if (!secret) return {}
  const forwarded = req.headers['x-vercel-forwarded-for'] ?? req.headers['x-forwarded-for']
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded
  const ip = (raw ?? req.socket.remoteAddress ?? '').split(',')[0].trim()
  if (!ip) return {}
  return { 'X-Lunika-Proxy-Secret': secret, 'X-Lunika-Client-Ip': ip }
}
