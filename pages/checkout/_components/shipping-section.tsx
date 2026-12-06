import { Truck } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency } from '@/utils/number'
import { courierLabel, formatEtd, rateKey, serviceLabel, tagRates } from '@/utils/shipping'
import { usePageContext } from '../_context'

const VISIBLE = 4

const ShippingSection = () => {
  const { rates, retryRates, selectedRate, selectRate } = usePageContext()
  const [expanded, setExpanded] = useState(false)

  const body = () => {
    if (rates.status === 'idle') return null
    if (rates.status === 'loading') return <p className="flex items-center gap-2 py-4 text-muted-foreground" role="status"><Spinner className="size-5" aria-label="Menghitung ongkir" />Menghitung ongkir…</p>
    if (rates.status === 'error') return <div className="rounded-md border bg-card p-4">
      <p role="alert" className="text-destructive">{rates.message}</p>
      <Button className="mt-3 h-11" variant="outline" onClick={retryRates}>Coba lagi</Button>
    </div>
    if (rates.data.rates.length === 0) return <p className="rounded-md border bg-card p-4 text-muted-foreground">Belum ada ekspedisi yang melayani alamat ini. Coba pilih kecamatan lain atau hubungi kami lewat WhatsApp.</p>
    const tagged = tagRates(rates.data.rates)
    // Tanpa "Lihat semua": 4 teratas menurut harga, tetapi opsi tercepat selalu ikut terlihat (menggantikan yang termahal di antaranya).
    const collapsed = tagged.slice(0, VISIBLE)
    const fastest = tagged.find(item => item.fastest)
    const shown = expanded ? tagged : fastest && !collapsed.includes(fastest) ? [...collapsed.slice(0, VISIBLE - 1), fastest] : collapsed
    return <>
      <RadioGroup className="grid gap-2" value={selectedRate ? rateKey(selectedRate) : ''} onValueChange={selectRate} aria-label="Pilih ekspedisi">
        {shown.map(({ rate, cheapest, fastest }) => {
          const key = rateKey(rate)
          const selected = selectedRate ? rateKey(selectedRate) === key : false
          const etd = formatEtd(rate.etd)
          return <label key={key} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border bg-card p-3 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 ${selected ? 'border-primary ring-2 ring-primary' : ''}`}>
            <RadioGroupItem value={key} aria-label={`${courierLabel(rate)} ${serviceLabel(rate)}, ${formatCurrency(rate.price)}`} />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold"><Truck className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />{courierLabel(rate)} {serviceLabel(rate)}
                {cheapest && <Badge variant="secondary">Termurah</Badge>}{fastest && <Badge variant="secondary">Tercepat</Badge>}</span>
              <span className="block text-sm text-muted-foreground">{[rate.description, etd].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="shrink-0 font-bold">{formatCurrency(rate.price)}</span>
          </label>
        })}
      </RadioGroup>
      {tagged.length > VISIBLE && <Button className="mt-2 h-11 w-full" variant="ghost" onClick={() => setExpanded(open => !open)}>{expanded ? 'Tampilkan lebih sedikit' : `Lihat semua (${tagged.length})`}</Button>}
      <p className="mt-2 text-xs text-muted-foreground">Berat tertagih {rates.data.weightGram / 1000} kg. {rates.data.stale ? 'Tarif ini data lama karena layanan ongkir sedang gangguan; harga bisa berubah. ' : ''}Ongkir dihitung ulang saat pesanan dibuat.</p>
    </>
  }

  return <section aria-labelledby="ekspedisi-judul">
    <h2 className="mb-3 text-sm font-bold tracking-wide text-muted-foreground uppercase" id="ekspedisi-judul">Pilih ekspedisi</h2>
    {body()}
  </section>
}

export default ShippingSection
