import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV !== 'production';

// Hanya host yang benar-benar dipakai toko: Turnstile (captcha di /checkout), Supabase Storage (foto produk dan unggah bukti bayar),
// dan ubin peta OpenStreetMap. Next menyisipkan skrip inline saat memuat halaman, jadi 'unsafe-inline' tetap diperlukan;
// pembatasan yang berguna di sini adalah daftar host skrip, bingkai, dan koneksi.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://tile.openstreetmap.org",
  "font-src 'self' data:",
  `connect-src 'self' https://*.supabase.co https://challenges.cloudflare.com${dev ? ' ws://localhost:* http://localhost:*' : ''}`,
  "frame-src https://challenges.cloudflare.com",
  "media-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  pageExtensions: ['page.tsx', 'page.ts'],
  poweredByHeader: false,
  // Gambar og:image dibuat di server dari font dan logo di public; sertakan berkasnya di bundel fungsi.
  outputFileTracingIncludes: { '/api/og/[slug]': ['./public/fonts/*.woff', './public/brand/lunika-horizontal-header.png'] },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'Content-Security-Policy', value: csp },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      ...(dev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
    ] }];
  },
};
export default nextConfig;
