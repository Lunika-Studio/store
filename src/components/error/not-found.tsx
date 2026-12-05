import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/url'

const NotFoundContent = () => <section className="my-6 rounded-[22px_6px_22px_6px] bg-secondary p-6">
  <h1 className="mb-4 text-2xl font-bold">Halaman tidak ditemukan</h1>
  <p className="mb-5 text-muted-foreground">Yuk, kembali melihat rak produk Lunika.</p>
  <Button className="h-12" asChild><Link href={ROUTES.PRODUCTS}>Buka katalog</Link></Button>
</section>

export default NotFoundContent
