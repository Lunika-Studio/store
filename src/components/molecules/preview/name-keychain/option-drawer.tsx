import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import ProductDrawer from '@/components/molecules/product/product-drawer'
import TextKeyboard from '@/components/molecules/product/text-keyboard'
import { formatCurrency } from '@/utils/number'
import { productAvailability } from '@/utils/product'
import SwatchGroup from '../shared/swatch-group'
import { CHAR_PATTERN, MAX_LENGTH, useNameKeychainContext } from './context'
import { NAME_FONTS } from './utils/fonts'

const TextOption = () => {
  const { text, typeChar, deleteChar, closeDrawer } = useNameKeychainContext()
  return <div>
    <Label className="sr-only" htmlFor="name-text">Nama</Label>
    <Input className="h-12 bg-card text-base shadow-md" id="name-text" value={text} readOnly inputMode="none" autoComplete="off" spellCheck={false} placeholder="Ketik namamu" aria-describedby="name-text-count" onKeyDown={event => {
      // Kolom hanya-baca: papan ketik fisik tetap bisa mengetik lewat tombol, papan ketik layar lewat <TextKeyboard />.
      if (event.key === 'Enter') closeDrawer()
      else if (event.key === 'Backspace') deleteChar()
      else if (!event.metaKey && !event.ctrlKey && !event.altKey && CHAR_PATTERN.test(event.key)) typeChar(event.key)
    }} />
    <p id="name-text-count" className="mt-2 text-right text-sm text-muted-foreground" aria-live="polite">{text.length}/{MAX_LENGTH} karakter</p>
    <TextKeyboard text={text} maxLength={MAX_LENGTH} onChar={typeChar} onDelete={deleteChar} mixedCase allowSpace />
  </div>
}

const FontOption = () => {
  const { font, text, setFontKey } = useNameKeychainContext()
  const sample = text.trim() || 'Nama'
  return <ToggleGroup type="single" value={font.key} onValueChange={value => { if (value) setFontKey(value) }} variant="outline" spacing={2} orientation="vertical" className="grid w-full" aria-label="Pilih font">
    {NAME_FONTS.map(item => <ToggleGroupItem key={item.key} value={item.key} className="h-auto min-h-14 w-full flex-col items-start gap-0.5 rounded-md px-4 py-2 data-[state=on]:border-primary data-[state=on]:ring-2 data-[state=on]:ring-primary" aria-label={`Font ${item.label}`}>
      <span className="text-xs font-normal text-muted-foreground">{item.label}</span>
      <span className="max-w-full truncate text-2xl leading-tight" style={{ fontFamily: `'${item.family}', sans-serif` }}>{sample}</span>
    </ToggleGroupItem>)}
  </ToggleGroup>
}

const ColorOption = () => {
  const { filaments, bodyFilament, fontFilament, setBodyColor, setFontColor } = useNameKeychainContext()
  return <div className="grid gap-5">
    <SwatchGroup label="Warna badan" value={bodyFilament} filaments={filaments} onChange={setBodyColor} />
    <SwatchGroup label="Warna font" hint="Gantungan ikut warna font." value={fontFilament} filaments={filaments} onChange={setFontColor} />
  </div>
}

const InfoOption = () => {
  const { product } = useNameKeychainContext()
  const extra = product.customization?.pricePerExtraCharacter ?? 0
  return <div className="grid gap-2">
    <p className="text-sm text-muted-foreground">{product.description}</p>
    <p className="text-sm text-muted-foreground">{productAvailability(product)}</p>
    <p className="text-sm text-muted-foreground">Harga mulai {formatCurrency(product.price)} untuk 1 karakter, lalu +{formatCurrency(extra)} untuk tiap karakter berikutnya (spasi tidak dihitung). Tampilan 3D ini perkiraan bentuk, warna, dan ukuran; hasil cetak bisa sedikit berbeda.</p>
  </div>
}

const DESCRIPTIONS = { text: 'Ketik nama yang mau dicetak.', font: 'Pilih jenis font untuk nama.', color: 'Pilih warna badan dan warna font.', info: 'Keterangan produk dan harga.' } as const

const OptionDrawer = () => {
  const { product, activeTab, closeDrawer } = useNameKeychainContext()
  const titles = { text: 'Teks', font: 'Font', color: 'Warna', info: product.name } as const
  const tab = activeTab ?? 'info'
  return <ProductDrawer open={activeTab !== null} onClose={closeDrawer} title={titles[tab]} description={DESCRIPTIONS[tab]} action={tab === 'info' ? 'none' : 'save'}>
    {activeTab === 'text' && <TextOption />}
    {activeTab === 'font' && <FontOption />}
    {activeTab === 'color' && <ColorOption />}
    {activeTab === 'info' && <InfoOption />}
  </ProductDrawer>
}

export default OptionDrawer
