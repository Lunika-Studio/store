import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ProductDrawer from '@/components/molecules/product/product-drawer'
import { formatCurrency } from '@/utils/number'
import { productAvailability } from '@/utils/product'
import SwatchGroup from '../shared/swatch-group'
import { CHAR_PATTERN, useClickerContext } from './context'
import TextKeyboard from './text-keyboard'

const TextOption = () => {
  const { text, typeChar, deleteChar, closeDrawer, maxLength } = useClickerContext()
  return <div>
    <Label className="sr-only" htmlFor="clicker-text">Nama</Label>
    <Input className="h-12 bg-card text-base uppercase shadow-md" id="clicker-text" value={text} readOnly inputMode="none" autoComplete="off" spellCheck={false} placeholder="Ketik namamu" aria-describedby="clicker-text-count" onKeyDown={event => {
      // Kolom hanya-baca: papan ketik fisik tetap bisa mengetik lewat tombol, papan ketik layar lewat <TextKeyboard />.
      if (event.key === 'Enter') closeDrawer()
      else if (event.key === 'Backspace') deleteChar()
      else if (!event.metaKey && !event.ctrlKey && !event.altKey && CHAR_PATTERN.test(event.key)) typeChar(event.key)
    }} />
    <p id="clicker-text-count" className="mt-2 text-right text-sm text-muted-foreground" aria-live="polite">{text.length}/{maxLength} karakter</p>
    <TextKeyboard />
  </div>
}

const CharacterOptions = () => {
  const { characters, character, setCharacter } = useClickerContext()
  return <div className="grid grid-cols-2 gap-3">
    {characters.map(item => <Button key={item.key} className="h-12" variant={item.key === character?.key ? 'default' : 'outline'} aria-pressed={item.key === character?.key} onClick={() => setCharacter(item.key)}>{item.label}</Button>)}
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
    <p className="text-sm text-muted-foreground">{productAvailability(product)}</p>
    <p className="text-sm text-muted-foreground">Harga mulai {formatCurrency(product.price)} untuk 1 karakter, lalu +{formatCurrency(extra)} untuk tiap karakter berikutnya. Tampilan 3D ini perkiraan bentuk, warna, dan ukuran; hasil cetak bisa sedikit berbeda.</p>
  </div>
}

const DESCRIPTIONS = { text: 'Ketik nama yang mau dicetak.', color: 'Pilih warna keycap, rumah, dan huruf.', info: 'Keterangan produk dan harga.', character: 'Pilih karakter; warna mengikuti karakternya.' } as const

const OptionDrawer = () => {
  const { product, activeTab, closeDrawer } = useClickerContext()
  const titles = { text: 'Teks', color: 'Warna', info: product.name, character: 'Karakter' } as const
  const tab = activeTab ?? 'info'
  return <ProductDrawer open={activeTab !== null} onClose={closeDrawer} title={titles[tab]} description={DESCRIPTIONS[tab]} action={tab === 'info' ? 'none' : 'save'}>
    {activeTab === 'character' && <CharacterOptions />}
    {activeTab === 'text' && <TextOption />}
    {activeTab === 'color' && <ColorOption />}
    {activeTab === 'info' && <InfoOption />}
  </ProductDrawer>
}

export default OptionDrawer
