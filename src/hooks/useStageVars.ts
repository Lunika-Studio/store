import { useEffect, useRef, useState, type CSSProperties } from 'react'

// Area utama produk mengisi sisa layar di antara header situs dan footer produk.
// Tinggi keduanya diukur dan diteruskan sebagai variabel CSS (`--header-h`, `--footer-h`).
export const useStageVars = () => {
  const footerRef = useRef<HTMLDivElement>(null)
  const [heights, setHeights] = useState({ header: 76, footer: 80 })

  useEffect(() => {
    const header = document.getElementById('site-header')
    const update = () => setHeights({ header: header?.offsetHeight ?? 76, footer: footerRef.current?.offsetHeight ?? 80 })
    const observer = new ResizeObserver(update)
    if (header) observer.observe(header)
    if (footerRef.current) observer.observe(footerRef.current)
    update()
    return () => observer.disconnect()
  }, [])

  const style = { '--header-h': `${heights.header}px`, '--footer-h': `${heights.footer}px` } as CSSProperties
  return { footerRef, style }
}
