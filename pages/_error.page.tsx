import Head from 'next/head'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const PageError = () => <>
  <Head><title>Halaman belum bisa dibuka | Lulika Studio</title></Head>
  <section className="my-6 rounded-[22px_6px_22px_6px] bg-secondary p-6" role="alert"><h1 className="mb-4 text-2xl font-bold">Halaman belum bisa dibuka</h1><p className="mb-5 text-muted-foreground">Coba kembali beberapa saat lagi.</p><Button className="h-12" asChild><Link href="/produk">Buka katalog</Link></Button></section>
</>
export default PageError
