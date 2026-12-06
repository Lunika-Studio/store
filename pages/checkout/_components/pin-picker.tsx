import dynamic from 'next/dynamic'
import { LocateFixed } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import ProductDrawer from '@/components/molecules/product/product-drawer'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import type { GeoPoint } from '@/types/shipping'

// Leaflet hanya dimuat di browser, dan hanya saat drawer peta dibuka.
const PinMap = dynamic(() => import('./pin-map'), { ssr: false, loading: () => <div className="grid h-72 place-items-center rounded-md border bg-secondary"><Spinner className="size-8 text-muted-foreground" aria-label="Memuat peta" /></div> })

interface PinPickerProps { open: boolean; onClose: () => void; value: GeoPoint | null; onSave: (point: GeoPoint) => void }

const PinPicker = ({ open, onClose, value, onSave }: PinPickerProps) => {
  const [point, setPoint] = useState<GeoPoint | null>(value)
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState('')

  // Setiap drawer dibuka, mulai dari titik yang tersimpan.
  useEffect(() => {
    if (open) {
      setPoint(value)
      setMessage('')
    }
  }, [open, value])

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setMessage('Browser ini tidak bisa membaca lokasi. Tandai titik langsung di peta.')
      return
    }
    setLocating(true)
    setMessage('')
    navigator.geolocation.getCurrentPosition(
      position => {
        setPoint({ lat: position.coords.latitude, lng: position.coords.longitude })
        setLocating(false)
      },
      () => {
        setMessage('Lokasi tidak bisa dibaca. Izinkan akses lokasi atau tandai titik langsung di peta.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [])

  return <ProductDrawer open={open} onClose={onClose} title="Titik rumah" description="Ketuk peta untuk menandai titik rumah, atau pakai lokasi saat ini.">
    <div className="grid gap-3">
      {open && <PinMap value={point} onChange={setPoint} />}
      <p className="text-sm text-muted-foreground" role="status">{message || (point ? `Titik: ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}` : 'Ketuk peta untuk menaruh penanda, lalu seret bila perlu.')}</p>
      <div className="flex gap-2">
        <Button className="h-11 flex-1" type="button" variant="outline" onClick={locate} disabled={locating}>{locating ? <Spinner className="size-4" aria-label="Mencari lokasi" /> : <LocateFixed aria-hidden="true" />}Lokasi saya</Button>
        <Button className="h-11 flex-1" type="button" disabled={!point} onClick={() => point && onSave(point)}>Simpan titik</Button>
      </div>
    </div>
  </ProductDrawer>
}

export default PinPicker
