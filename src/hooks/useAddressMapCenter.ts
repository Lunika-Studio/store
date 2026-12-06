import { useEffect, useState } from 'react'
import { searchMapPlaces } from '@/services/maps'
import type { CheckoutAddress, GeoPoint } from '@/types/shipping'

export const useAddressMapCenter = (open: boolean, address: CheckoutAddress, savedPoint: GeoPoint | null) => {
  const [center, setCenter] = useState<GeoPoint | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle')
  const { destination } = address
  // Cukup area tujuan untuk posisi awal; alamat jalan dan data penerima tidak dikirim otomatis.
  const query = [destination.subdistrict || destination.district, destination.city].filter(Boolean).join(', ') || destination.label
  const hasSavedPoint = savedPoint !== null

  useEffect(() => {
    setCenter(null)
    setState('idle')
    if (!open || hasSavedPoint) return
    const controller = new AbortController()
    setState('loading')
    void searchMapPlaces(query.slice(0, 160), controller.signal).then(result => {
      if (controller.signal.aborted) return
      const place = result.data?.[0]
      if (place) setCenter({ lat: place.lat, lng: place.lng })
      setState('ready')
    })
    return () => controller.abort()
  }, [open, hasSavedPoint, query])

  return { center, state }
}
