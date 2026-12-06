import type { NextApiRequest, NextApiResponse } from 'next'
import Get from 'api/get'
import { clientHeaders } from 'api/client-headers'
import { API_ENDPOINTS } from '@/constants/endpoints'
import { sendUpstreamError } from './_proxy'

// Perantara ke API Lunika: URL API hanya dikenal server, dan browser cukup memanggil alamat yang sama dengan toko.
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Metode tidak didukung.' } })
    return
  }
  try {
    res.status(200).json(await Get({ endpoint: API_ENDPOINTS.SHIPPING_DESTINATIONS, params: { search: String(req.query.search ?? '') }, headers: clientHeaders(req) }))
  } catch (error) {
    sendUpstreamError(res, error)
  }
}

export default handler
