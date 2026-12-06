import { Button } from '@/components/ui/button'
import type { Filament } from '@/types/product'
import { cn } from '@/utils/classname'
import { filamentLabel } from './filaments'

interface SwatchGroupProps {
  label: string
  /** Keterangan kecil di bawah judul, mis. bagian lain yang ikut berwarna sama. */
  hint?: string
  value: Filament
  filaments: Filament[]
  onChange: (filamentId: string) => void
}

// Pilihan warna dari daftar filament: lingkaran warna, yang terpilih diberi cincin.
const SwatchGroup = ({ label, hint, value, filaments, onChange }: SwatchGroupProps) => <div>
  <p className="mb-2 flex items-baseline justify-between gap-3 font-bold">{label}<span className="text-sm font-normal text-muted-foreground">{filamentLabel(value)}</span></p>
  {hint && <p className="-mt-1 mb-2 text-sm text-muted-foreground">{hint}</p>}
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {filaments.map(item => <Button key={item.id} className="size-11 rounded-full p-0 hover:bg-transparent" size="icon" variant="ghost" aria-label={`${label}: ${filamentLabel(item)}`} aria-pressed={value.id === item.id} title={filamentLabel(item)} onClick={() => onChange(item.id)}>
      <span className={cn('size-9 rounded-full border border-black/15', value.id === item.id && 'ring-2 ring-primary ring-offset-2 ring-offset-background')} style={{ backgroundColor: item.colorHex }} />
    </Button>)}
  </div>
</div>

export default SwatchGroup
