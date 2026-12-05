import { Delete } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MAX_LENGTH, useClickerContext } from './context'

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'] as const

// Papan ketik A–Z/0–9 di dalam drawer, supaya papan ketik bawaan ponsel tidak muncul dan menggeser tampilan.
const TextKeyboard = () => {
  const { text, typeChar, deleteChar } = useClickerContext()
  const full = text.length >= MAX_LENGTH
  return <div className="mt-4 grid gap-1.5" role="group" aria-label="Papan ketik">
    {ROWS.map(row => {
      const last = row === 'ZXCVBNM'
      return <div key={row} className="flex gap-1.5" style={row.length === 9 ? { paddingInline: '5%' } : undefined}>
        {[...row].map(char => <Button key={char} className="h-11 min-w-0 flex-1 px-0 text-base font-semibold" variant="outline" disabled={full} onClick={() => typeChar(char)}>{char}</Button>)}
        {last && <Button className="h-11 min-w-0 flex-[1.6] px-0" variant="secondary" disabled={text.length === 0} onClick={deleteChar} aria-label="Hapus karakter terakhir" title="Hapus"><Delete aria-hidden="true" /></Button>}
      </div>
    })}
  </div>
}

export default TextKeyboard
