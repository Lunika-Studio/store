import dynamic from 'next/dynamic'
import { Box, CaseSensitive, Images, Palette, Type } from 'lucide-react'
import PhotoCarousel from '@/components/molecules/product/photo-carousel'
import ProductFooter from '@/components/molecules/product/product-footer'
import ProductStage from '@/components/molecules/product/product-stage'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useStageVars } from '@/hooks/useStageVars'
import type { CustomizerProps } from '@/types/product'
import { formatCurrency } from '@/utils/number'
import NameKeychainProvider, { useNameKeychainContext } from './context'
import OptionDrawer from './option-drawer'

// three.js hanya dimuat di browser, dan hanya saat komponen ini dipakai.
const NameViewer = dynamic(() => import('./name-viewer'), { ssr: false })

const cm = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const Content = () => {
  const { product, text, font, bodyFilament, fontFilament, size, status, mode, activeTab, price, setStatus, setSize, toggleMode, toggleTab, handleCta, captureRef } = useNameKeychainContext()
  const { footerRef, style } = useStageVars()
  const isCustom = mode === 'custom'
  const name = text.trim()
  const hasText = name.length > 0
  const count = name.replace(/ /g, '').length

  return <div style={style}>
    <ProductStage
      title={product.name}
      subtitle={isCustom && hasText && size ? `± ${cm.format(size.length / 10)} × ${cm.format(size.width / 10)} × ${cm.format(size.height / 10)} cm` : undefined}
      infoActive={activeTab === 'info'}
      onInfo={() => toggleTab('info')}
      actions={<Button className="size-11 rounded-full shadow-md" size="icon" variant="outline" onClick={toggleMode} aria-pressed={!isCustom} aria-label={isCustom ? 'Foto asli' : 'Kustomisasi'} title={isCustom ? 'Foto asli' : 'Kustomisasi'}>
        {isCustom ? <Images aria-hidden="true" /> : <Box aria-hidden="true" />}
      </Button>}
      floating={isCustom ? <>
        <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('text')} aria-expanded={activeTab === 'text'}><Type aria-hidden="true" />Teks</Button>
        <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('font')} aria-expanded={activeTab === 'font'}><CaseSensitive aria-hidden="true" />Font</Button>
        <Button className="h-11 rounded-full px-4 shadow-md" variant="outline" onClick={() => toggleTab('color')} aria-expanded={activeTab === 'color'}><Palette aria-hidden="true" />Warna</Button>
      </> : null}
    >
      {isCustom && <NameViewer text={name} fontKey={font.key} bodyColor={bodyFilament.colorHex} fontColor={fontFilament.colorHex} onStatus={setStatus} onSize={setSize} captureRef={captureRef} />}
      {!isCustom && <PhotoCarousel photos={product.photos} />}
      {isCustom && status === 'loading' && <div className="absolute inset-0 grid place-items-center"><Spinner className="size-8 text-muted-foreground" aria-label="Memuat pratinjau" /></div>}
      {isCustom && status === 'error' && <p className="absolute inset-0 grid place-items-center p-6 text-center text-destructive" role="alert">Pratinjau 3D belum bisa ditampilkan. Pastikan browser mendukung WebGL.</p>}
      {isCustom && status === 'ready' && !hasText && <p className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center text-muted-foreground">Ketik nama untuk melihat pratinjau.</p>}
    </ProductStage>
    <ProductFooter
      ref={footerRef}
      caption={hasText ? `${count} karakter` : 'Mulai dari'}
      priceText={formatCurrency(hasText ? price : product.price)}
      ctaLabel={hasText ? 'Tambah ke keranjang' : 'Ketik nama'}
      onCta={handleCta}
    />
    <OptionDrawer />
  </div>
}

// Komponen kustomisasi lengkap untuk produk "Name Keychain": pratinjau 3D papan nama yang menggantung (huruf timbul di atas dasar
// yang mengikuti kontur teks), opsi teks, font, dan warna, harga, serta keranjang. Dipakai oleh registry pratinjau (`../registry.ts`).
const NameKeychainPreview = ({ product, filaments }: CustomizerProps) => <NameKeychainProvider product={product} filaments={filaments}><Content /></NameKeychainProvider>

export default NameKeychainPreview
