import dynamic from 'next/dynamic'
import { LocateFixed, Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import ProductDrawer from '@/components/molecules/product/product-drawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { useMapSearch } from '@/hooks/useMapSearch'
import { useAddressMapCenter } from '@/hooks/useAddressMapCenter'
import type { CheckoutAddress, GeoPoint } from '@/types/shipping'

// Leaflet hanya dimuat di browser, dan hanya saat drawer peta dibuka.
const PinMap = dynamic(() => import('./pin-map'), { ssr: false, loading: () => <div className="grid h-72 place-items-center rounded-md border bg-secondary"><Spinner className="size-8 text-muted-foreground" aria-label="Memuat peta" /></div> })

interface PinPickerProps { open: boolean; onClose: () => void; value: GeoPoint | null; address: CheckoutAddress; onSave: (point: GeoPoint) => void }

const PinPicker = ({ open, onClose, value, address, onSave }: PinPickerProps) => {
  const [point, setPoint] = useState<GeoPoint | null>(value)
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState('')
  const search = useMapSearch(open)
  const initial = useAddressMapCenter(open, address, value)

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

  return <ProductDrawer open={open} onClose={onClose} title="Titik rumah" description="Cari alamat atau tempat, lalu ketuk atau geser penanda untuk memastikan titik rumah.">
    <div className="grid gap-3">
      <form onSubmit={search.search} className="grid gap-2">
        <Label htmlFor="map-search">Cari alamat atau tempat</Label>
        <div className="flex gap-2">
          <Input id="map-search" className="h-11 bg-card" type="search" value={search.query} onChange={event => search.changeQuery(event.target.value)} maxLength={160} placeholder="Nama jalan, tempat, atau area" autoComplete="off" aria-describedby="map-search-status" />
          <Button className="h-11" type="submit" disabled={search.state === 'loading' || initial.state === 'loading'}>{search.state === 'loading' ? <Spinner className="size-4" aria-hidden="true" /> : <Search className="size-4" aria-hidden="true" />}Cari</Button>
        </div>
      </form>
      <div id="map-search-status" aria-live="polite" className="text-sm text-muted-foreground empty:hidden">
        {initial.state === 'loading' && 'Mencari area alamat tersimpan…'}
        {search.state === 'loading' && 'Mencari tempat…'}
        {search.state === 'error' && <p role="alert" className="text-destructive">{search.error}</p>}
        {search.state === 'ready' && search.places.length === 0 && 'Tempat tidak ditemukan. Coba nama jalan, tempat terdekat, atau tambahkan nama kota.'}
      </div>
      {search.places.length > 0 && <ul className="max-h-44 overflow-y-auto rounded-md border bg-card" aria-label="Hasil pencarian tempat" data-vaul-no-drag>
        {search.places.map(place => <li key={place.id} className="border-t first:border-t-0">
          <Button className="h-auto min-h-11 w-full flex-col items-start gap-1 rounded-none px-3 py-2 text-left whitespace-normal hover:no-underline" variant="ghost" onClick={() => { setPoint({ lat: place.lat, lng: place.lng }); setMessage(''); search.changeQuery(place.title) }}>
            <span className="font-semibold">{place.title}</span>
            {place.description && <span className="text-xs font-normal text-muted-foreground">{place.description}</span>}
          </Button>
        </li>)}
      </ul>}
      {open && <PinMap value={point} center={initial.center} onChange={setPoint} />}
      <p className="text-sm text-muted-foreground" role="status">{message || (point ? `Titik: ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}` : initial.center ? 'Peta diarahkan ke sekitar alamat tersimpan. Ketuk posisi rumah untuk menaruh penanda.' : 'Ketuk peta untuk menaruh penanda, lalu seret bila perlu.')}</p>
      <div className="flex gap-2">
        <Button className="h-11 flex-1" type="button" onClick={locate} disabled={locating}>{locating ? <Spinner className="size-4" aria-label="Mencari lokasi" /> : <LocateFixed aria-hidden="true" />}Lokasi saya</Button>
        <Button className="h-11 flex-1" type="button" disabled={!point} onClick={() => point && onSave(point)}>Simpan titik</Button>
      </div>
      <p className="text-xs text-muted-foreground">Pencarian <a className="underline" href="https://photon.komoot.io/" target="_blank" rel="noreferrer">Photon</a> · Data <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></p>
    </div>
  </ProductDrawer>
}

export default PinPicker
