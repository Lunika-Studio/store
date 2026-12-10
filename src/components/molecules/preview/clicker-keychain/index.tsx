import dynamic from 'next/dynamic'
import { Palette, Smile, Type } from 'lucide-react'
import ModeThumbnail from '@/components/molecules/product/mode-thumbnail'
import PhotoCarousel from '@/components/molecules/product/photo-carousel'
import ProductFooter from '@/components/molecules/product/product-footer'
import ProductStage from '@/components/molecules/product/product-stage'
import { Button } from '@/components/ui/button'
import PreviewLoading from '../shared/preview-loading'
import { useStageVars } from '@/hooks/useStageVars'
import type { CustomizerProps } from '@/types/product'
import { formatCurrency } from '@/utils/number'
import ClickerProvider, { useClickerContext, type ClickerVariant } from './context'
import OptionDrawer from './option-drawer'
import { formatClickerSize } from './utils/dimensions'

// three.js hanya dimuat di browser, dan hanya saat komponen ini dipakai.
const ClickerViewer = dynamic(() => import('./clicker-viewer'), { ssr: false })

const Content = () => {
  const { product, text, keyColor, housingColor, letterColor, status, mode, activeTab, price, setStatus, toggleMode, designImage, toggleTab, handleCta, captureRef, getShareDraft, characters, character, colorsLocked } = useClickerContext()
  const { footerRef, style } = useStageVars()
  const isCustom = mode === 'custom'
  const hasText = text.length > 0

  return <div style={style}>
    <ProductStage
      title={product.name}
      subtitle={hasText ? formatClickerSize(text.length, character) : undefined}
      watermark={isCustom}
      infoActive={activeTab === 'info'}
      onInfo={() => toggleTab('info')}
      corner={<ModeThumbnail isCustom={isCustom} photos={product.photos} designImage={designImage} hangerShare={0.29} onToggle={toggleMode} />}
      floating={isCustom ? <>
        {characters.length > 0 && <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('character')} aria-expanded={activeTab === 'character'}><Smile aria-hidden="true" />Karakter</Button>}
        <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('text')} aria-expanded={activeTab === 'text'}><Type aria-hidden="true" />Teks</Button>
        {!colorsLocked && <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('color')} aria-expanded={activeTab === 'color'}><Palette aria-hidden="true" />Warna</Button>}
      </> : null}
    >
      {isCustom && <ClickerViewer text={text} keyColor={keyColor} housingColor={housingColor} letterColor={letterColor} character={character} onStatus={setStatus} captureRef={captureRef} />}
      {!isCustom && <PhotoCarousel photos={product.photos} />}
      {isCustom && status === 'loading' && <PreviewLoading />}
      {isCustom && status === 'error' && <p className="absolute inset-0 grid place-items-center p-6 text-center text-destructive" role="alert">Tampilan 3D belum bisa dimuat. Pastikan browser mendukung WebGL.</p>}
      {isCustom && status === 'ready' && !hasText && <p className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center text-muted-foreground">Ketik nama untuk melihat tampilan 3D.</p>}
    </ProductStage>
    <ProductFooter
      ref={footerRef}
      caption={hasText ? `${text.length} tombol` : 'Mulai dari'}
      priceText={formatCurrency(hasText ? price : product.price)}
      ctaLabel={hasText ? 'Tambah ke keranjang' : 'Ketik nama'}
      iconOnly={hasText}
      getShare={getShareDraft}
      onCta={handleCta}
    />
    <OptionDrawer />
  </div>
}

// Komponen kustomisasi lengkap untuk produk "Clicker Keychain": pratinjau 3D yang menggantung, opsi teks dan warna,
// harga, dan keranjang. Dipakai oleh registry pratinjau (`../registry.ts`) saat slug produk cocok.
const ClickerKeychainPreview = ({ product, filaments, design, variant = 'clicker' }: CustomizerProps & { variant?: ClickerVariant }) => <ClickerProvider product={product} filaments={filaments} design={design} variant={variant}><Content /></ClickerProvider>

export default ClickerKeychainPreview
