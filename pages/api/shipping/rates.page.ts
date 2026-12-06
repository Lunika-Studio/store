import type { NextApiRequest, NextApiResponse } from 'next'
import Post from 'api/post'
import { clientHeaders } from 'api/client-headers'
import { API_ENDPOINTS } from '@/constants/endpoints'
import { sendUpstreamError } from './_proxy'

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Metode tidak didukung.' } })
    return
  }
  try {
    res.status(200).json(await Post({ endpoint: API_ENDPOINTS.SHIPPING_RATES, body: req.body, headers: clientHeaders(req) }))
  } catch (error) {
    sendUpstreamError(res, error)
  }
}

export default handler
