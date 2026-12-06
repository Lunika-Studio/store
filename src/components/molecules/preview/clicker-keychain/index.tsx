import dynamic from 'next/dynamic'
import { Box, Images, Palette, Type } from 'lucide-react'
import PhotoCarousel from '@/components/molecules/product/photo-carousel'
import ProductFooter from '@/components/molecules/product/product-footer'
import ProductStage from '@/components/molecules/product/product-stage'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useStageVars } from '@/hooks/useStageVars'
import type { CustomizerProps } from '@/types/product'
import { formatCurrency } from '@/utils/number'
import ClickerProvider, { useClickerContext } from './context'
import OptionDrawer from './option-drawer'
import { formatClickerSize } from './utils/dimensions'

// three.js hanya dimuat di browser, dan hanya saat komponen ini dipakai.
const ClickerViewer = dynamic(() => import('./clicker-viewer'), { ssr: false })

const Content = () => {
  const { product, text, keyColor, housingColor, letterColor, status, mode, activeTab, price, setStatus, toggleMode, toggleTab, handleCta, captureRef } = useClickerContext()
  const { footerRef, style } = useStageVars()
  const isCustom = mode === 'custom'
  const hasText = text.length > 0

  return <div style={style}>
    <ProductStage
      title={product.name}
      subtitle={isCustom && hasText ? formatClickerSize(text.length) : undefined}
      infoActive={activeTab === 'info'}
      onInfo={() => toggleTab('info')}
      actions={<Button className="size-11 rounded-full shadow-md" size="icon" variant="outline" onClick={toggleMode} aria-pressed={!isCustom} aria-label={isCustom ? 'Foto asli' : 'Kustomisasi'} title={isCustom ? 'Foto asli' : 'Kustomisasi'}>
        {isCustom ? <Images aria-hidden="true" /> : <Box aria-hidden="true" />}
      </Button>}
      floating={isCustom ? <>
        <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('text')} aria-expanded={activeTab === 'text'}><Type aria-hidden="true" />Teks</Button>
        <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('color')} aria-expanded={activeTab === 'color'}><Palette aria-hidden="true" />Warna</Button>
      </> : null}
    >
      {isCustom && <ClickerViewer text={text} keyColor={keyColor} housingColor={housingColor} letterColor={letterColor} onStatus={setStatus} captureRef={captureRef} />}
      {!isCustom && <PhotoCarousel photos={product.photos} />}
      {isCustom && status === 'loading' && <div className="absolute inset-0 grid place-items-center"><Spinner className="size-8 text-muted-foreground" aria-label="Memuat pratinjau" /></div>}
      {isCustom && status === 'error' && <p className="absolute inset-0 grid place-items-center p-6 text-center text-destructive" role="alert">Pratinjau 3D belum bisa ditampilkan. Pastikan browser mendukung WebGL.</p>}
      {isCustom && status === 'ready' && !hasText && <p className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center text-muted-foreground">Ketik nama untuk melihat pratinjau.</p>}
    </ProductStage>
    <ProductFooter
      ref={footerRef}
      caption={hasText ? `${text.length} tombol` : 'Mulai dari'}
      priceText={formatCurrency(hasText ? price : product.price)}
      ctaLabel={hasText ? 'Tambah ke keranjang' : 'Ketik nama'}
      onCta={handleCta}
    />
    <OptionDrawer />
  </div>
}

// Komponen kustomisasi lengkap untuk produk "Clicker Keychain": pratinjau 3D yang menggantung, opsi teks dan warna,
// harga, dan keranjang. Dipakai oleh registry pratinjau (`../registry.ts`) saat slug produk cocok.
const ClickerKeychainPreview = ({ product, filaments }: CustomizerProps) => <ClickerProvider product={product} filaments={filaments}><Content /></ClickerProvider>

export default ClickerKeychainPreview
