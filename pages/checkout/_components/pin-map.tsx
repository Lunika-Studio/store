import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useRef } from 'react'
import type { GeoPoint } from '@/types/shipping'

interface PinMapProps { value: GeoPoint | null; center: GeoPoint | null; onChange: (point: GeoPoint) => void }

// Jakarta, bila belum ada titik: pembeli menggeser peta atau memakai lokasinya sendiri.
const DEFAULT_CENTER: [number, number] = [-6.2088, 106.8456]

// Penanda dibuat dari elemen HTML (bukan gambar bawaan Leaflet yang sering rusak lewat bundler).
const markerIcon = L.divIcon({
  className: '',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  html: '<span style="display:block;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#9d3f27;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>',
})

// Peta OpenStreetMap: ketuk untuk menaruh penanda, seret untuk memindahkannya.
const PinMap = ({ value, center, onChange }: PinMapProps) => {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const marker = useRef<L.Marker | null>(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => { onChangeRef.current = onChange }, [onChange])

  useEffect(() => {
    if (!container.current) return
    const initial = value ?? center
    let initialZoom = 11
    if (center) initialZoom = 14
    if (value) initialZoom = 17
    const instance = L.map(container.current, { zoomControl: true, attributionControl: true }).setView(initial ? [initial.lat, initial.lng] : DEFAULT_CENTER, initialZoom)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(instance)
    const place = (lat: number, lng: number) => {
      if (marker.current) marker.current.setLatLng([lat, lng])
      else {
        marker.current = L.marker([lat, lng], { icon: markerIcon, draggable: true }).addTo(instance)
        marker.current.on('dragend', () => {
          const at = marker.current?.getLatLng()
          if (at) onChangeRef.current({ lat: at.lat, lng: at.lng })
        })
      }
    }
    if (value) place(value.lat, value.lng)
    instance.on('click', event => {
      place(event.latlng.lat, event.latlng.lng)
      onChangeRef.current({ lat: event.latlng.lat, lng: event.latlng.lng })
    })
    map.current = instance
    // Drawer baru selesai menggeser saat peta dibuat; ukurannya dihitung ulang setelahnya.
    const resize = setTimeout(() => instance.invalidateSize(), 350)
    return () => { clearTimeout(resize); instance.remove(); map.current = null; marker.current = null }
    // Peta dibuat sekali; perubahan titik dari luar ditangani efek di bawah.
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Titik yang berubah dari luar (mis. "Pakai lokasi saya") memindahkan penanda dan peta.
  useEffect(() => {
    if (!map.current) return
    if (!value) {
      if (center) map.current.setView([center.lat, center.lng], 14)
      return
    }
    if (marker.current) marker.current.setLatLng([value.lat, value.lng])
    else {
      marker.current = L.marker([value.lat, value.lng], { icon: markerIcon, draggable: true }).addTo(map.current)
      marker.current.on('dragend', () => {
        const at = marker.current?.getLatLng()
        if (at) onChangeRef.current({ lat: at.lat, lng: at.lng })
      })
    }
    map.current.setView([value.lat, value.lng], Math.max(map.current.getZoom(), 17))
  }, [value, center])

  // `data-vaul-no-drag`: menggeser peta tidak boleh ikut menutup drawer.
  return <div ref={container} data-vaul-no-drag className="h-72 w-full overflow-hidden rounded-md border bg-secondary" role="application" aria-label="Peta untuk menandai titik rumah" />
}

export default PinMap
