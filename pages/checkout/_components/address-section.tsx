import { MapPin, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { searchDestinations } from '@/services/shipping'
import type { CheckoutAddress, ShippingDestination } from '@/types/shipping'
import { destinationLine, formatDestination } from '@/utils/shipping'
import { usePageContext } from '../_context'
import PinPicker from './pin-picker'

const WHATSAPP = /^\+?[0-9]{9,15}$/
const NAME = /^[\p{L}\p{M}0-9 .,'’-]+$/u
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
// Setiap pencarian unik memakai satu hit dari kuota harian ongkir: mulai 4 huruf dan tunggu pembeli selesai mengetik.
const MIN_SEARCH = 4
const SEARCH_DELAY_MS = 700

// Pencarian lokasi tujuan dengan jeda ketik; hasil dipilih dari daftar (id lokasi dipakai untuk menghitung ongkir).
const DestinationField = ({ value, onChange }: { value: ShippingDestination | null; onChange: (value: ShippingDestination | null) => void }) => {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState<ShippingDestination[]>([])
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'empty'>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const query = term.trim()
    if (query.length < MIN_SEARCH) {
      setResults([])
      setState('idle')
      return
    }
    const controller = new AbortController()
    setState('loading')
    const timer = setTimeout(() => {
      void searchDestinations(query, controller.signal).then(result => {
        if (controller.signal.aborted) return
        if (!result.status || !result.data) {
          setState('error')
          setMessage(result.message)
          return
        }
        setResults(result.data)
        setState(result.data.length === 0 ? 'empty' : 'idle')
      })
    }, SEARCH_DELAY_MS)
    return () => { clearTimeout(timer); controller.abort() }
  }, [term])

  if (value) {
    const { title, subtitle } = formatDestination(value)
    return <div>
      <Label className="mb-2 block">Kecamatan / kota</Label>
      <div className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-input bg-card px-3 py-2 shadow-md">
        <div className="min-w-0">
          <p className="leading-snug font-medium wrap-anywhere">{title}</p>
          {subtitle && <p className="text-sm leading-snug text-muted-foreground wrap-anywhere">{subtitle}</p>}
        </div>
        <Button className="h-9 shrink-0" type="button" variant="outline" onClick={() => { onChange(null); setTerm('') }}>Ganti</Button>
      </div>
    </div>
  }

  return <div>
    <Label className="mb-2 block" htmlFor="destination-search">Kecamatan / kota</Label>
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input className="h-12 bg-card pl-9" id="destination-search" type="search" value={term} onChange={event => setTerm(event.target.value)} placeholder="Ketik kecamatan, kota, atau kode pos" autoComplete="off" maxLength={60} aria-describedby="destination-help" />
    </div>
    <p id="destination-help" className="mt-2 text-sm text-muted-foreground" role="status">
      {state === 'loading' && <span className="inline-flex items-center gap-2"><Spinner className="size-4" aria-label="Mencari" />Mencari…</span>}
      {state === 'empty' && 'Lokasi tidak ditemukan. Coba nama kecamatan atau kode pos.'}
      {state === 'error' && message}
      {state === 'idle' && results.length === 0 && 'Ketik minimal 4 huruf (nama kelurahan, kecamatan, atau kode pos), lalu pilih dari daftar.'}
    </p>
    {results.length > 0 && <ul className="mt-2 max-h-56 overflow-y-auto rounded-md border bg-card" aria-label="Hasil pencarian lokasi">
      {results.map(item => <li key={item.id} className="border-t first:border-t-0">
        <button className="min-h-11 w-full px-3 py-2 text-left hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none" type="button" onClick={() => onChange(item)}>
          <span className="block text-sm leading-snug font-medium wrap-anywhere">{formatDestination(item).title}</span>
          <span className="block text-xs leading-snug text-muted-foreground wrap-anywhere">{formatDestination(item).subtitle}</span>
        </button>
      </li>)}
    </ul>}
  </div>
}

const AddressForm = () => {
  const { address, saveAddress, cancelEditAddress } = usePageContext()
  const [name, setName] = useState(address?.name ?? '')
  const [whatsapp, setWhatsapp] = useState(address?.whatsapp ?? '')
  const [email, setEmail] = useState(address?.email ?? '')
  const [destination, setDestination] = useState<ShippingDestination | null>(address?.destination ?? null)
  const [street, setStreet] = useState(address?.street ?? '')
  const [submitted, setSubmitted] = useState(false)

  const errors = {
    name: NAME.test(name.trim()) && name.trim().length >= 2 ? '' : 'Isi nama penerima (huruf, angka, spasi, dan tanda baca sederhana).',
    whatsapp: WHATSAPP.test(whatsapp.trim()) ? '' : 'Nomor WhatsApp 9–15 angka, boleh diawali +.',
    email: EMAIL.test(email.trim()) ? '' : 'Isi email yang valid untuk kabar progres pesanan.',
    destination: destination ? '' : 'Pilih kecamatan atau kota dari daftar.',
    street: street.trim().length >= 8 ? '' : 'Isi alamat lengkap (jalan, nomor, RT/RW), minimal 8 karakter.',
  }
  const valid = Object.values(errors).every(message => message === '')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!valid || !destination) return
    const next: CheckoutAddress = { name: name.trim(), whatsapp: whatsapp.trim(), email: email.trim().toLowerCase(), destination, street: street.trim() }
    // Titik rumah dipertahankan bila lokasi tujuannya tidak berubah.
    if (address?.location && address.destination.id === destination.id) next.location = address.location
    saveAddress(next)
  }

  return <form className="grid gap-4" onSubmit={submit} noValidate>
    <div>
      <Label className="mb-2 block" htmlFor="address-name">Nama penerima</Label>
      <Input className="h-12 bg-card" id="address-name" value={name} onChange={event => setName(event.target.value)} autoComplete="name" maxLength={100} aria-invalid={submitted && Boolean(errors.name)} />
      {submitted && errors.name && <p className="mt-2 text-sm text-destructive" role="alert">{errors.name}</p>}
    </div>
    <div>
      <Label className="mb-2 block" htmlFor="address-whatsapp">Nomor WhatsApp</Label>
      <Input className="h-12 bg-card" id="address-whatsapp" type="tel" inputMode="tel" value={whatsapp} onChange={event => setWhatsapp(event.target.value)} autoComplete="tel" maxLength={16} placeholder="081234567890" aria-invalid={submitted && Boolean(errors.whatsapp)} />
      {submitted && errors.whatsapp && <p className="mt-2 text-sm text-destructive" role="alert">{errors.whatsapp}</p>}
    </div>
    <div>
      <Label className="mb-2 block" htmlFor="address-email">Email</Label>
      <Input className="h-12 bg-card" id="address-email" type="email" inputMode="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" maxLength={254} placeholder="nama@email.com" aria-invalid={submitted && Boolean(errors.email)} />
      {submitted && errors.email ? <p className="mt-2 text-sm text-destructive" role="alert">{errors.email}</p> : <p className="mt-2 text-xs text-muted-foreground">Kabar progres pesanan dikirim ke email ini.</p>}
    </div>
    <div>
      <DestinationField value={destination} onChange={setDestination} />
      {submitted && errors.destination && <p className="mt-2 text-sm text-destructive" role="alert">{errors.destination}</p>}
    </div>
    <div>
      <Label className="mb-2 block" htmlFor="address-street">Alamat lengkap</Label>
      <Textarea className="min-h-24 bg-card" id="address-street" value={street} onChange={event => setStreet(event.target.value)} autoComplete="street-address" maxLength={300} placeholder="Nama jalan, nomor rumah, RT/RW, patokan" aria-invalid={submitted && Boolean(errors.street)} />
      {submitted && errors.street && <p className="mt-2 text-sm text-destructive" role="alert">{errors.street}</p>}
    </div>
    <div className="flex gap-2">
      {address && <Button className="h-11 flex-1" type="button" variant="outline" onClick={cancelEditAddress}>Batal</Button>}
      <Button className="h-11 flex-1" type="submit">Simpan alamat</Button>
    </div>
  </form>
}

const AddressSummary = () => {
  const { address, editAddress, clearAddress, setLocation } = usePageContext()
  const [pinOpen, setPinOpen] = useState(false)
  if (!address) return null
  const { location } = address
  return <div className="grid gap-3">
    <div className="rounded-md border bg-card p-3">
      <p className="font-bold wrap-anywhere">{address.name}</p>
      <p className="text-sm text-muted-foreground">{address.whatsapp}</p>
      <p className="text-sm text-muted-foreground wrap-anywhere">{address.email}</p>
      <p className="mt-2 text-sm wrap-anywhere">{address.street}</p>
      <p className="text-sm text-muted-foreground wrap-anywhere">{destinationLine(address.destination)}</p>
    </div>
    <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4 shrink-0" aria-hidden="true" />{location ? 'Titik rumah sudah ditandai' : 'Titik rumah belum ditandai (opsional, membantu kurir menemukan rumah)'}</p>
    <div className="flex gap-2">
      <Button className="h-10 flex-1" onClick={() => setPinOpen(true)}>{location ? 'Ubah titik rumah' : 'Tandai titik rumah'}</Button>
      <Button className="h-10 flex-1" onClick={editAddress}>Ubah alamat</Button>
    </div>
    <button type="button" className="justify-self-start text-sm text-muted-foreground underline underline-offset-4" onClick={clearAddress}>Hapus alamat tersimpan di perangkat ini</button>
    <PinPicker open={pinOpen} onClose={() => setPinOpen(false)} value={location ?? null} address={address} onSave={point => { setLocation(point); setPinOpen(false) }} />
  </div>
}

const AddressSection = () => {
  const { editingAddress } = usePageContext()
  return <section aria-labelledby="alamat-judul">
    <h2 className="mb-3 text-sm font-bold tracking-wide text-muted-foreground uppercase" id="alamat-judul">Alamat pengiriman</h2>
    {editingAddress ? <AddressForm /> : <AddressSummary />}
  </section>
}

export default AddressSection
