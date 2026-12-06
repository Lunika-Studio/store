import Compressor from 'compressorjs'

/** Sisi terpanjang bukti bayar setelah dikecilkan; cukup tajam untuk layar ponsel dan desktop. */
export const MAX_PROOF_SIDE = 1600
const WEBP_QUALITY = 0.82
const JPEG_QUALITY = 0.85
const ALLOWED_TYPES = ['image/webp', 'image/jpeg', 'image/png']

// Safari tidak bisa menulis WebP dari canvas: toDataURL diam-diam menghasilkan PNG, jadi cukup memeriksa awalan hasilnya.
const canEncodeWebp = () => {
  try {
    return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
}

const extensionFor = (type: string) => {
  if (type === 'image/webp') return 'webp'
  if (type === 'image/jpeg') return 'jpg'
  return 'png'
}

/**
 * Mengecilkan foto di browser sebelum diunggah (Compressor.js): sisi terpanjang maks 1600 px, orientasi EXIF diterapkan
 * (foto iPhone tidak miring), hasilnya WebP, atau JPEG berlatar putih di browser yang tidak bisa menulis WebP (Safari/iPhone).
 * File asli dipakai bila pengecilan gagal atau hasilnya tidak lebih kecil.
 */
export const compressProof = (file: File): Promise<File> => new Promise(resolve => {
  const webp = canEncodeWebp()
  const mimeType = webp ? 'image/webp' : 'image/jpeg'
  new Compressor(file, {
    quality: webp ? WEBP_QUALITY : JPEG_QUALITY,
    maxWidth: MAX_PROOF_SIDE,
    maxHeight: MAX_PROOF_SIDE,
    mimeType,
    checkOrientation: true,
    strict: true,
    // JPEG tidak punya transparansi: latar putih supaya PNG transparan tidak menjadi hitam.
    beforeDraw(context, canvas) {
      if (webp) return
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, canvas.width, canvas.height)
    },
    success(result) {
      if (result === file || !ALLOWED_TYPES.includes(result.type)) {
        resolve(file)
        return
      }
      resolve(new File([result], `${file.name.replace(/\.[^.]+$/, '')}.${extensionFor(result.type)}`, { type: result.type }))
    },
    error() {
      resolve(file)
    },
  })
})
