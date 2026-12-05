import CatalogContent from '@/components/catalog/catalog-content'
import { usePageContext } from '../_context'

const PageContent = () => {
  const catalog = usePageContext()
  return <>
    <section className="mt-2.5 mb-10 rounded-[8px_38px_8px_8px] bg-secondary px-6 py-8 min-[580px]:p-9">
      <p className="mb-5 text-sm">Dari studio kecil kami</p>
      <h1 className="mb-5 text-[clamp(2.2rem,7vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-.055em]">Bentuk kecil.<br />Ide yang dekat.</h1>
      <p className="max-w-85 text-muted-foreground">Produk 3D printing dan desain orisinal untuk menemani keseharian.</p>
    </section>
    <section><h2 className="mb-1 text-xl font-bold tracking-tight">Di rak Lunika</h2><p className="text-muted-foreground">Lihat koleksi yang tersedia.</p></section>
    <CatalogContent {...catalog} />
  </>
}
export default PageContent
