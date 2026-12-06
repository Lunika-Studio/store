import { useEffect, useRef, useState } from 'react'

interface TurnstileApi {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}
declare global { interface Window { turnstile?: TurnstileApi } }

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

// Satu-satunya skrip pihak ketiga di toko, dimuat hanya di /checkout (tidak pernah di /pesanan yang memuat token akses pesanan).
const loadScript = () => new Promise<TurnstileApi>((resolve, reject) => {
  if (window.turnstile) { resolve(window.turnstile); return }
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`)
  const script = existing ?? Object.assign(document.createElement('script'), { src: SCRIPT_SRC, async: true })
  script.addEventListener('load', () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile'))))
  script.addEventListener('error', () => reject(new Error('turnstile')))
  if (!existing) document.head.appendChild(script)
})

interface TurnstileWidgetProps {
  onToken: (token: string | null) => void
  registerReset: (reset: () => void) => void
}

/** Captcha Cloudflare Turnstile; tampil hanya bila perlu (interaction-only) dan memberi token sekali pakai lewat onToken. */
const TurnstileWidget = ({ onToken, registerReset }: TurnstileWidgetProps) => {
  const container = useRef<HTMLDivElement>(null)
  const onTokenRef = useRef(onToken)
  const [interactive, setInteractive] = useState(false)
  useEffect(() => { onTokenRef.current = onToken }, [onToken])

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !container.current) return
    let widgetId = ''
    let disposed = false
    const element = container.current
    loadScript().then(api => {
      if (disposed) return
      widgetId = api.render(element, {
        sitekey: TURNSTILE_SITE_KEY,
        appearance: 'interaction-only',
        // Mode interaction-only menyembunyikan widget sampai Cloudflare butuh centang manual; saat itu tampilkan petunjuk dan gulir ke widget.
        'before-interactive-callback': () => {
          setInteractive(true)
          element.scrollIntoView({ block: 'center', behavior: 'smooth' })
        },
        'after-interactive-callback': () => setInteractive(false),
        callback: (token: string) => {
          setInteractive(false)
          onTokenRef.current(token)
        },
        'expired-callback': () => onTokenRef.current(null),
        'error-callback': () => onTokenRef.current(null),
      })
      registerReset(() => {
        onTokenRef.current(null)
        if (widgetId) api.reset(widgetId)
      })
    }).catch(() => onTokenRef.current(null))
    return () => {
      disposed = true
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [registerReset])

  if (!TURNSTILE_SITE_KEY) return null
  return <div className="grid gap-2">
    {interactive && <p role="status" className="text-center text-sm font-semibold">Selesaikan verifikasi keamanan di bawah untuk membuat pesanan.</p>}
    <div ref={container} className="flex justify-center" />
  </div>
}

export default TurnstileWidget
