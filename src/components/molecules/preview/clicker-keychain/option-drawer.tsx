import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ProductDrawer from '@/components/molecules/product/product-drawer'
import { cn } from '@/utils/classname'
import { formatCurrency } from '@/utils/number'
import { MAX_LENGTH, useClickerContext } from './context'
import { COLORS, colorName } from './utils/colors'

interface SwatchGroupProps { label: string; value: string; onChange: (value: string) => void }

const SwatchGroup = ({ label, value, onChange }: SwatchGroupProps) => <div>
  <p className="mb-2 flex items-baseline justify-between gap-3 font-bold">{label}<span className="text-sm font-normal text-muted-foreground">{colorName(value)}</span></p>
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {COLORS.map(item => <Button key={item.value} className="size-11 rounded-full p-0 hover:bg-transparent" size="icon" variant="ghost" aria-label={`${label}: ${item.name}`} aria-pressed={value === item.value} title={item.name} onClick={() => onChange(item.value)}>
      <span className={cn('size-9 rounded-full border border-black/15', value === item.value && 'ring-2 ring-primary ring-offset-2 ring-offset-background')} style={{ backgroundColor: item.value }} />
    </Button>)}
  </div>
</div>

const TextOption = () => {
  const { text, handleTextChange, closeDrawer } = useClickerContext()
  return <div>
    <Label className="mb-2 flex items-baseline justify-between gap-3 font-bold" htmlFor="clicker-text">Nama<span className="text-sm font-normal text-muted-foreground">{text.length}/{MAX_LENGTH} karakter</span></Label>
    <Input className="h-12 text-base uppercase" id="clicker-text" value={text} onChange={handleTextChange} maxLength={MAX_LENGTH} autoComplete="off" spellCheck={false} autoFocus placeholder="Ketik namamu" aria-describedby="clicker-text-help" onKeyDown={event => { if (event.key === 'Enter') closeDrawer() }} />
    <p id="clicker-text-help" className="mt-2 text-sm text-muted-foreground">Hanya huruf A–Z dan angka 0–9.</p>
  </div>
}

const ColorOption = () => {
  const { keyColor, housingColor, letterColor, setKeyColor, setHousingColor, setLetterColor } = useClickerContext()
  return <div className="grid gap-5">
    <SwatchGroup label="Warna keycap" value={keyColor} onChange={setKeyColor} />
    <SwatchGroup label="Warna rumah" value={housingColor} onChange={setHousingColor} />
    <SwatchGroup label="Warna huruf" value={letterColor} onChange={setLetterColor} />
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
  return <ProductDrawer open={activeTab !== null} onClose={closeDrawer} title={titles[tab]} description={DESCRIPTIONS[tab]}>
    {activeTab === 'text' && <TextOption />}
    {activeTab === 'color' && <ColorOption />}
    {activeTab === 'info' && <InfoOption />}
  </ProductDrawer>
}

export default OptionDrawer
