import { PREVIEW_MAPPINGS } from '@/components/molecules/preview/mapping'
import { cleanClickerText, cleanNameText } from './share-design'

// Kalimat yang dilihat penerima tautan bagikan: pesan WhatsApp, judul kartu, dan deskripsi kartu.
export const SHARE_CARD_DESCRIPTION = 'Pilih teks dan warna sendiri, lihat jadinya langsung dalam 3D, tinggal pesan. Dicetak 3D oleh Lunika Studio.'

/** Judul kartu dari teks yang diketik; `undefined` bila produk atau teksnya tidak dikenal (kartu memakai judul produk). */
export const shareCardTitle = (slug: string, text: string | undefined): string | undefined => {
  const preview = PREVIEW_MAPPINGS.find(item => item.slug === slug)?.preview
  if (preview === 'name-keychain') {
    const name = cleanNameText(text)
    return name ? `Gantungan ${name} bikinanku ✨` : undefined
  }
  if (preview === 'character-keychain') {
    const name = cleanClickerText(text)
    return name ? `Karakter ${name} bikinanku ✨` : undefined
  }
  if (preview === 'clicker-keychain') {
    const name = cleanClickerText(text)
    return name ? `Clicker ${name} bikinanku ✨` : undefined
  }
  return undefined
}

/** Pesan WhatsApp (tebal dengan tanda bintang); tanpa nama desain, pesan umum tentang produk.
 * Emoji sengaja dari blok BMP (✨ U+2728, ⬇️ U+2B07): emoji 4-byte (mis. 😆 👇) hilang jadi "�" di WhatsApp desktop lewat wa.me. */
export const whatsappMessage = (productName: string, designText: string | undefined, url: string) =>
  designText
    ? `Liat deh gantungan bikinanku, namanya *${designText}* ✨ Kamu juga bisa bikin versimu sendiri di sini ⬇️\n${url}`
    : `Liat deh ${productName} di Lunika Studio ⬇️\n${url}`
