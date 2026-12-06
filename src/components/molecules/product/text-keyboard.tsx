import { ArrowBigUp, Delete } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/classname'

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'] as const
const DELETE_KEY = 'delete'
const SHIFT_KEY = 'shift'
const SPACE_KEY = 'space'
// Tombol tetap menyala sebentar setelah dilepas, supaya ketukan cepat pun terlihat.
const PRESS_MIN_MS = 120
const PRESSED = 'border-primary bg-primary text-primary-foreground hover:bg-primary'

interface TextKeyboardProps {
  text: string
  maxLength: number
  onChar: (char: string) => void
  onDelete: () => void
  /** Huruf besar dan kecil (dengan tombol shift); bila false semua huruf kapital. */
  mixedCase?: boolean
  /** Tombol spasi di baris bawah. */
  allowSpace?: boolean
}

// Papan ketik di dalam drawer, supaya papan ketik bawaan ponsel tidak muncul dan menggeser tampilan.
const TextKeyboard = ({ text, maxLength, onChar, onDelete, mixedCase = false, allowSpace = false }: TextKeyboardProps) => {
  const [pressed, setPressed] = useState<string | null>(null)
  // null = otomatis (kapital di awal teks dan setelah spasi), true/false = pilihan pengguna untuk satu huruf berikutnya.
  const [shiftOverride, setShiftOverride] = useState<boolean | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const full = text.length >= maxLength
  const autoShift = text.length === 0 || text.endsWith(' ')
  const upper = !mixedCase || (shiftOverride ?? autoShift)

  useEffect(() => () => clearTimeout(timer.current), [])
  const press = useCallback((key: string) => {
    clearTimeout(timer.current)
    setPressed(key)
  }, [])
  const release = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPressed(null), PRESS_MIN_MS)
  }, [])
  const feedback = (key: string) => ({ onPointerDown: () => press(key), onPointerUp: release, onPointerLeave: release, onPointerCancel: release })

  const typeLetter = (char: string) => {
    onChar(upper ? char : char.toLowerCase())
    setShiftOverride(null)
  }
  const label = (char: string) => /[A-Z]/.test(char) && !upper ? char.toLowerCase() : char

  return <div className="mt-4 grid gap-1.5" role="group" aria-label="Papan ketik">
    {ROWS.map(row => {
      const last = row === 'ZXCVBNM'
      return <div key={row} className="flex gap-1.5" style={row.length === 9 ? { paddingInline: '5%' } : undefined}>
        {last && mixedCase && <Button className={cn('h-11 min-w-0 flex-[1.4] px-0', pressed === SHIFT_KEY && PRESSED)} variant={upper ? 'default' : 'secondary'} aria-pressed={upper} aria-label="Huruf kapital" title="Kapital" onClick={() => setShiftOverride(!upper)} {...feedback(SHIFT_KEY)}><ArrowBigUp aria-hidden="true" /></Button>}
        {[...row].map(char => <Button key={char} className={cn('h-11 min-w-0 flex-1 px-0 text-base font-semibold', pressed === char && PRESSED)} variant="outline" disabled={full} onClick={() => (/[0-9]/.test(char) ? onChar(char) : typeLetter(char))} {...feedback(char)}>{label(char)}</Button>)}
        {last && <Button className={cn('h-11 min-w-0 px-0', mixedCase ? 'flex-[1.4]' : 'flex-[1.6]', pressed === DELETE_KEY && PRESSED)} variant="secondary" disabled={text.length === 0} onClick={onDelete} aria-label="Hapus karakter terakhir" title="Hapus" {...feedback(DELETE_KEY)}><Delete aria-hidden="true" /></Button>}
      </div>
    })}
    {allowSpace && <Button className={cn('h-11', pressed === SPACE_KEY && PRESSED)} variant="outline" disabled={full || text.length === 0 || text.endsWith(' ')} onClick={() => onChar(' ')} aria-label="Spasi" {...feedback(SPACE_KEY)}>Spasi</Button>}
  </div>
}

export default TextKeyboard
