import { Truck } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency } from '@/utils/number'
import { courierLabel, formatEtd, rateKey, serviceLabel, tagRates, type TaggedRate } from '@/utils/shipping'
import { usePageContext } from '../_context'

const ShippingSection = () => {
  const { rates, retryRates, selectedRate, selectRate } = usePageContext()

  const body = () => {
    if (rates.status === 'idle') return null
    if (rates.status === 'loading') return <p className="flex items-center gap-2 py-4 text-muted-foreground" role="status"><Spinner className="size-5" aria-label="Menghitung ongkir" />Menghitung ongkir…</p>
    if (rates.status === 'error') return <div className="rounded-md border bg-card p-4">
      <p role="alert" className="text-destructive">{rates.message}</p>
      <Button className="mt-3 h-11" variant="outline" onClick={retryRates}>Coba lagi</Button>
    </div>
    if (rates.data.rates.length === 0) return <p className="rounded-md border bg-card p-4 text-muted-foreground">Belum ada ekspedisi yang melayani alamat ini. Coba pilih kecamatan lain atau hubungi kami lewat WhatsApp.</p>
    const groups = new Map<string, TaggedRate[]>()
    for (const item of tagRates(rates.data.rates)) {
      const code = item.rate.courierCode
      const group = groups.get(code) ?? []
      group.push(item)
      groups.set(code, group)
    }

    return <>
      <Accordion type="single" collapsible defaultValue={selectedRate?.courierCode} className="space-y-2">
        {[...groups].map(([code, services]) => {
          const selected = selectedRate?.courierCode === code ? selectedRate : null
          const lowestPrice = Math.min(...services.map(({ rate }) => rate.price))
          return <AccordionItem key={code} value={code} className={`overflow-hidden rounded-md border bg-card last:border-b ${selected ? 'border-primary' : ''}`}>
            <AccordionTrigger className="min-h-16 cursor-pointer items-center gap-3 px-3 py-3 hover:no-underline">
              <span className="shrink-0"><Truck className="size-4 text-muted-foreground" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{courierLabel(services[0].rate)}</span>
                <span className={`block text-xs ${selected ? 'text-primary' : 'text-muted-foreground'}`}>{selected ? `Dipilih · ${serviceLabel(selected)}` : `${services.length} layanan`}</span>
              </span>
              <span className="shrink-0 text-right">
                {!selected && <span className="block text-xs font-normal text-muted-foreground">Mulai dari</span>}
                <span className="font-bold">{formatCurrency(selected?.price ?? lowestPrice)}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-3 pt-1 pb-3">
              <RadioGroup className="grid gap-2" value={selectedRate ? rateKey(selectedRate) : ''} onValueChange={selectRate} aria-label={`Layanan ${courierLabel(services[0].rate)}`}>
                {services.map(({ rate, cheapest, fastest }) => {
                  const key = rateKey(rate)
                  const isSelected = selectedRate ? rateKey(selectedRate) === key : false
                  const etd = formatEtd(rate.etd)
                  return <label key={key} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border bg-card p-3 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 ${isSelected ? 'border-primary ring-2 ring-primary' : ''}`}>
                    <RadioGroupItem value={key} aria-label={`${courierLabel(rate)} ${serviceLabel(rate)}, ${formatCurrency(rate.price)}`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold">{serviceLabel(rate)}
                        {cheapest && <Badge variant="secondary">Termurah</Badge>}{fastest && <Badge variant="secondary">Tercepat</Badge>}</span>
                      <span className="block text-sm text-muted-foreground">{[rate.description, etd].filter(Boolean).join(' · ')}</span>
                    </span>
                    <span className="shrink-0 font-bold">{formatCurrency(rate.price)}</span>
                  </label>
                })}
              </RadioGroup>
            </AccordionContent>
          </AccordionItem>
        })}
      </Accordion>
      <p className="mt-2 text-xs text-muted-foreground">Berat tertagih {rates.data.weightGram / 1000} kg. {rates.data.stale ? 'Tarif ini data lama karena layanan ongkir sedang gangguan; harga bisa berubah. ' : ''}Ongkir dihitung ulang saat pesanan dibuat.</p>
    </>
  }

  return <section aria-labelledby="ekspedisi-judul">
    <h2 className="mb-3 text-sm font-bold tracking-wide text-muted-foreground uppercase" id="ekspedisi-judul">Pilih ekspedisi</h2>
    {body()}
  </section>
}

export default ShippingSection
