import type { IncomingMessage } from 'node:http'

/** Alamat dasar situs dari header permintaan (di belakang proxy Vercel); `null` bila tidak ada host. */
export const requestOrigin = (req: IncomingMessage): string | null => {
  const host = req.headers['x-forwarded-host'] ?? req.headers.host
  const proto = req.headers['x-forwarded-proto'] ?? 'https'
  if (!host) return null
  return `${String(proto).split(',')[0]}://${String(host).split(',')[0]}`
}
