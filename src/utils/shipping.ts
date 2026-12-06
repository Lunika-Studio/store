import type { ShippingDestination, ShippingRate } from '@/types/shipping'

/** Kunci unik satu opsi pengiriman (kurir + layanan). */
export const rateKey = (rate: ShippingRate) => `${rate.courierCode}:${rate.service}`

/** Rentang hari dari teks kurir seperti "1-2 day", "2 - 3 hari" atau "1 day"; null bila tidak terbaca. */
export const parseEtd = (etd: string): { min: number; max: number } | null => {
  const match = etd.match(/(\d+)(?:\s*-\s*(\d+))?/)
  if (!match) return null
  const min = Number(match[1])
  return { min, max: match[2] ? Number(match[2]) : min }
}

/** "Tiba 1 - 2 hari"; teks kurir apa adanya bila tidak bisa dibaca, kosong bila tidak ada. */
export const formatEtd = (etd: string): string => {
  const days = parseEtd(etd)
  if (!days) return etd.trim()
  if (days.max === 0) return 'Tiba hari ini'
  return days.min === days.max ? `Tiba ${days.min} hari` : `Tiba ${days.min} - ${days.max} hari`
}

// Nama kurir dari provider panjang ("Jalur Nugraha Ekakurir (JNE)"); di toko dipakai nama singkat yang dikenal pembeli.
const COURIER_NAMES: Record<string, string> = { jne: 'JNE', jnt: 'J&T', sicepat: 'SiCepat', anteraja: 'AnterAja', lion: 'Lion Parcel', ninja: 'Ninja Xpress', pos: 'POS Indonesia', tiki: 'TIKI' }
const SERVICE_NAMES: Record<string, string> = {
  REG: 'Reguler', ECO: 'Ekonomi', ND: 'Next Day', SPS: 'Super Speed', HALU: 'Halu', BEST: 'Best',
  REGPACK: 'Reg Pack', BOSSPACK: 'Boss Pack', JAGOPACK: 'Jago Pack', ONEPACK: 'One Pack',
}
export const courierLabel = (rate: ShippingRate) => COURIER_NAMES[rate.courierCode] ?? rate.courierName
export const serviceLabel = (rate: ShippingRate) => SERVICE_NAMES[rate.service.toUpperCase()] ?? rate.service

export interface TaggedRate { rate: ShippingRate; cheapest: boolean; fastest: boolean }

/**
 * Menandai opsi termurah dan tercepat. Tercepat = batas atas hari terkecil (lalu batas bawah, lalu harga); opsi tanpa perkiraan
 * hari tidak pernah ditandai tercepat. Bila hanya ada satu opsi, tidak ada tanda. Urutan masukan dipertahankan.
 */
export const tagRates = (rates: ShippingRate[]): TaggedRate[] => {
  if (rates.length < 2) return rates.map(rate => ({ rate, cheapest: false, fastest: false }))
  const lowestPrice = Math.min(...rates.map(rate => rate.price))
  const timed = rates.flatMap(rate => {
    const days = parseEtd(rate.etd)
    return days ? [{ rate, days }] : []
  }).sort((a, b) => a.days.max - b.days.max || a.days.min - b.days.min || a.rate.price - b.rate.price)
  const fastest = timed[0]?.rate
  return rates.map(rate => ({ rate, cheapest: rate.price === lowestPrice, fastest: rate === fastest }))
}

// Nama wilayah dari provider semuanya huruf besar ("KLENDER, DUREN SAWIT"); singkatan resmi tetap kapital.
const ABBREVIATIONS = new Set(['DKI', 'DI', 'NTB', 'NTT'])
const titleCase = (value: string) => value.trim().split(/\s+/).filter(Boolean)
  .map(word => ABBREVIATIONS.has(word.toUpperCase()) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')

/** Dua baris untuk kolom lokasi: "Klender, Duren Sawit" dan "Jakarta Timur, DKI Jakarta · 13470". */
export const formatDestination = (destination: ShippingDestination): { title: string; subtitle: string } => {
  const parts = [destination.subdistrict, destination.district].map(titleCase).filter(Boolean)
  const title = parts.filter((part, index) => parts.findIndex(other => other.toLowerCase() === part.toLowerCase()) === index).join(', ')
  const region = [destination.city, destination.province].map(titleCase).filter(Boolean).join(', ')
  const subtitle = [region, destination.zipCode].filter(Boolean).join(' · ')
  // Data lama tanpa rincian wilayah: pakai label apa adanya.
  return title ? { title, subtitle } : { title: titleCase(destination.label), subtitle: '' }
}

/** Satu baris alamat wilayah untuk ringkasan: "Klender, Duren Sawit, Jakarta Timur, DKI Jakarta 13470". */
export const destinationLine = (destination: ShippingDestination): string => {
  const { title, subtitle } = formatDestination(destination)
  return [title, subtitle.replace(' · ', ' ')].filter(Boolean).join(', ')
}
