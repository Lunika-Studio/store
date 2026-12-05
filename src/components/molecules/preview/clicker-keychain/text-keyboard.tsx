import { Delete } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/classname'
import { MAX_LENGTH, useClickerContext } from './context'

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'] as const
const DELETE_KEY = 'delete'
// Tombol tetap menyala sebentar setelah dilepas, supaya ketukan cepat pun terlihat.
const PRESS_MIN_MS = 120

// Papan ketik A–Z/0–9 di dalam drawer, supaya papan ketik bawaan ponsel tidak muncul dan menggeser tampilan.
const TextKeyboard = () => {
  const { text, typeChar, deleteChar } = useClickerContext()
  const [pressed, setPressed] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const full = text.length >= MAX_LENGTH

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

  return <div className="mt-4 grid gap-1.5" role="group" aria-label="Papan ketik">
    {ROWS.map(row => {
      const last = row === 'ZXCVBNM'
      return <div key={row} className="flex gap-1.5" style={row.length === 9 ? { paddingInline: '5%' } : undefined}>
        {[...row].map(char => <Button key={char} className={cn('h-11 min-w-0 flex-1 px-0 text-base font-semibold', pressed === char && 'border-primary bg-primary text-primary-foreground hover:bg-primary')} variant="outline" disabled={full} onClick={() => typeChar(char)} {...feedback(char)}>{char}</Button>)}
        {last && <Button className={cn('h-11 min-w-0 flex-[1.6] px-0', pressed === DELETE_KEY && 'bg-primary text-primary-foreground hover:bg-primary')} variant="secondary" disabled={text.length === 0} onClick={deleteChar} aria-label="Hapus karakter terakhir" title="Hapus" {...feedback(DELETE_KEY)}><Delete aria-hidden="true" /></Button>}
      </div>
    })}
  </div>
}

export default TextKeyboard
