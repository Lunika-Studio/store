export interface ShippingDestination {
  id: number
  /** Nama lengkap lokasi, mis. "JATIASIH, BEKASI, JAWA BARAT, 17423". */
  label: string
  province: string
  city: string
  district: string
  subdistrict: string
  zipCode: string
}

export interface ShippingRate {
  courierCode: string
  courierName: string
  service: string
  description: string
  /** Ongkos kirim dalam rupiah (bilangan bulat); perkiraan, dihitung ulang server saat pesanan dibuat. */
  price: number
  /** Perkiraan lama kirim dari kurir, mis. "2-3 day". */
  etd: string
}

export interface ShippingRates {
  rates: ShippingRate[]
  /** Berat tertagih (gram), dibulatkan ke atas per kilogram. */
  weightGram: number
  updatedAt: string
  /** Provider gagal dan tarif lama yang ditampilkan. */
  stale: boolean
}

/** Titik rumah pembeli di peta. */
export interface GeoPoint { lat: number; lng: number }

export interface CheckoutAddress {
  name: string
  whatsapp: string
  email: string
  destination: ShippingDestination
  /** Jalan, nomor rumah, RT/RW, patokan. */
  street: string
  location?: GeoPoint
}
