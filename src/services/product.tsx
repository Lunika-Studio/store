import type { ServiceResult } from '@/types/api'
import type { Product } from '@/types/product'

// DUMMY: data sementara sampai API produk tersedia. Ganti isi fungsi ini dengan `Get` ke
// endpoint detail produk (misalnya GET /v1/catalog/products/:slug); bentuk `Product` tidak berubah.
// Foto di bawah adalah foto contoh sementara, bukan produk Lunika.
const DUMMY_PRODUCTS: Product[] = [
  {
    slug: 'clicker-keychain',
    name: 'Clicker Keychain',
    seoTitle: 'Gantungan Kunci Clicker Custom Nama',
    description: 'Pesan gantungan kunci clicker custom nama dengan keycap huruf yang bisa diklik. Pilih warna keycap, rumah, dan huruf, lalu lihat pratinjau 3D-nya.',
    price: 20000,
    hasCustomization: true,
    customization: { pricePerExtraCharacter: 5000 },
    photos: [
      { src: '/dummy/clicker-photo-1.webp', alt: 'Dua gantungan kunci clicker enam tombol: satu rumah putih dengan keycap kuning, pink, dan ungu bergambar cakar dan bunga, satu rumah pink dengan keycap putih', dummy: true },
      { src: '/dummy/clicker-photo-2.webp', alt: 'Dua gantungan kunci clicker delapan tombol berbentuk batang cokelat: satu berwarna krem dan satu berwarna cokelat', dummy: true },
    ],
  },
]

// Mengembalikan `data: null` dengan `status: true` bila produk tidak ada (halaman 404), dan `status: false` bila gagal dimuat.
export const getProduct = async (slug: string): Promise<ServiceResult<Product>> => {
  const product = DUMMY_PRODUCTS.find(item => item.slug === slug) ?? null
  return { status: true, data: product, message: '' }
}
