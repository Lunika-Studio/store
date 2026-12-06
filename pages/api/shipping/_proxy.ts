import axios from 'axios'
import type { NextApiResponse } from 'next'

/** Meneruskan galat dari API Lunika apa adanya (kode dan pesan berbahasa Indonesia); selain itu 502. */
export const sendUpstreamError = (res: NextApiResponse, error: unknown) => {
  if (axios.isAxiosError(error) && error.response) {
    res.status(error.response.status).json(error.response.data)
    return
  }
  res.status(502).json({ error: { code: 'UPSTREAM_UNAVAILABLE', message: 'Ongkir belum bisa dihitung sekarang. Coba lagi sebentar.' } })
}
