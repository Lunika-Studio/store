import { cn } from '@/utils/classname'

const ROWS = 16
const COLS = 7

// Watermark logo Lunika Studio berderet diagonal (miring -30°) dengan opacity 0,1 sebagai latar di BELAKANG tampilan 3D (z negatif di
// dalam stage yang `isolate`). Karena hanya latar halaman, tangkapan 3D untuk dibagikan (latar transparan) tidak memuatnya.
// Tidak bisa disentuh, jadi putar, zoom, dan geser model tetap berfungsi.
const Watermark = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-[0.1]">
    <div className="absolute -inset-1/2 flex -rotate-[30deg] flex-col justify-center gap-10">
      {Array.from({ length: ROWS }, (_, row) => (
        <div key={row} className={cn('flex shrink-0 justify-center gap-10', row % 2 === 1 && 'translate-x-[100px]')}>
          {Array.from({ length: COLS }, (_, col) => (
            <img key={col} className="h-10 w-auto shrink-0" src="/brand/lunika-horizontal-header.png" alt="" width={1378} height={515} decoding="async" />
          ))}
        </div>
      ))}
    </div>
  </div>
)

export default Watermark
