import { useEffect, useState } from 'react'
import { Progress } from '@/components/ui/progress'

// Pemuatan pratinjau (kode 3D + font) tidak punya ukuran total yang bisa diukur, jadi bar mendekati 90% secara melambat dan
// baru penuh saat pratinjau siap (komponen ini dilepas). Waktu mulai disimpan di modul agar bar tidak mundur ke 0 ketika
// fallback `dynamic()` berganti dengan loading di dalam viewer.
let startedAt = 0
let resetTimer: ReturnType<typeof setTimeout> | undefined

const progressAt = (elapsed: number) => Math.round(90 * (1 - Math.exp(-elapsed / 1800)))

const PreviewLoading = () => {
  const [value, setValue] = useState(() => (startedAt ? progressAt(Date.now() - startedAt) : 0))

  useEffect(() => {
    clearTimeout(resetTimer)
    if (!startedAt) startedAt = Date.now()
    const tick = () => setValue(progressAt(Date.now() - startedAt))
    tick()
    const timer = setInterval(tick, 150)
    return () => {
      clearInterval(timer)
      resetTimer = setTimeout(() => { startedAt = 0 }, 400)
    }
  }, [])

  return (
    <div className="absolute inset-0 grid place-items-center p-6" role="status" aria-label="Memuat">
      <div className="w-48 max-w-full space-y-2 text-center">
        <Progress value={value} aria-label="Memuat" />
        <p className="text-xs text-muted-foreground">Memuat… {value}%</p>
      </div>
    </div>
  )
}

export default PreviewLoading
