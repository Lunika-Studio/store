import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ProductDrawer from '@/components/molecules/product/product-drawer'
import { cn } from '@/utils/classname'
import { formatCurrency } from '@/utils/number'
import { CHAR_PATTERN, MAX_LENGTH, filamentLabel, useClickerContext } from './context'
import TextKeyboard from './text-keyboard'
import type { Filament } from '@/types/product'

interface SwatchGroupProps { label: string; value: Filament; filaments: Filament[]; onChange: (filamentId: string) => void }

const SwatchGroup = ({ label, value, filaments, onChange }: SwatchGroupProps) => <div>
  <p className="mb-2 flex items-baseline justify-between gap-3 font-bold">{label}<span className="text-sm font-normal text-muted-foreground">{filamentLabel(value)}</span></p>
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {filaments.map(item => <Button key={item.id} className="size-11 rounded-full p-0 hover:bg-transparent" size="icon" variant="ghost" aria-label={`${label}: ${filamentLabel(item)}`} aria-pressed={value.id === item.id} title={filamentLabel(item)} onClick={() => onChange(item.id)}>
      <span className={cn('size-9 rounded-full border border-black/15', value.id === item.id && 'ring-2 ring-primary ring-offset-2 ring-offset-background')} style={{ backgroundColor: item.colorHex }} />
    </Button>)}
  </div>
</div>

const TextOption = () => {
  const { text, typeChar, deleteChar, closeDrawer } = useClickerContext()
  return <div>
    <Label className="sr-only" htmlFor="clicker-text">Nama</Label>
    <Input className="h-12 text-base uppercase" id="clicker-text" value={text} readOnly inputMode="none" autoComplete="off" spellCheck={false} placeholder="Ketik namamu" aria-describedby="clicker-text-count" onKeyDown={event => {
      // Kolom hanya-baca: papan ketik fisik tetap bisa mengetik lewat tombol, papan ketik layar lewat <TextKeyboard />.
      if (event.key === 'Enter') closeDrawer()
      else if (event.key === 'Backspace') deleteChar()
      else if (!event.metaKey && !event.ctrlKey && !event.altKey && CHAR_PATTERN.test(event.key)) typeChar(event.key)
    }} />
    <p id="clicker-text-count" className="mt-2 text-right text-sm text-muted-foreground" aria-live="polite">{text.length}/{MAX_LENGTH} karakter</p>
    <TextKeyboard />
  </div>
}

const ColorOption = () => {
  const { filaments, keyFilament, housingFilament, letterFilament, setKeyColor, setHousingColor, setLetterColor } = useClickerContext()
  return <div className="grid gap-5">
    <SwatchGroup label="Warna keycap" value={keyFilament} filaments={filaments} onChange={setKeyColor} />
    <SwatchGroup label="Warna rumah" value={housingFilament} filaments={filaments} onChange={setHousingColor} />
    <SwatchGroup label="Warna huruf" value={letterFilament} filaments={filaments} onChange={setLetterColor} />
  </div>
}

const InfoOption = () => {
  const { product } = useClickerContext()
  const extra = product.customization?.pricePerExtraCharacter ?? 0
  return <div className="grid gap-2">
    <p className="text-sm text-muted-foreground">{product.description}</p>
    <p className="text-sm text-muted-foreground">Harga mulai {formatCurrency(product.price)} untuk 1 karakter, lalu +{formatCurrency(extra)} untuk tiap karakter berikutnya. Pratinjau ini perkiraan bentuk, warna, dan ukuran; hasil cetak bisa sedikit berbeda.</p>
  </div>
}

const DESCRIPTIONS = { text: 'Ketik nama yang mau dicetak.', color: 'Pilih warna keycap, rumah, dan huruf.', info: 'Keterangan produk dan harga.' } as const

const OptionDrawer = () => {
  const { product, activeTab, closeDrawer } = useClickerContext()
  const titles = { text: 'Teks', color: 'Warna', info: product.name } as const
  const tab = activeTab ?? 'info'
  return <ProductDrawer open={activeTab !== null} onClose={closeDrawer} title={titles[tab]} description={DESCRIPTIONS[tab]} action={tab === 'info' ? 'none' : 'save'}>
    {activeTab === 'text' && <TextOption />}
    {activeTab === 'color' && <ColorOption />}
    {activeTab === 'info' && <InfoOption />}
  </ProductDrawer>
}

export default OptionDrawer
