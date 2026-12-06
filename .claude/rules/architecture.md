# Architecture

## State Management

No global AppContext. Each page owns its `_context.tsx`.

| Context               | Location                      | Scope                  |
| --------------------- | ----------------------------- | ---------------------- |
| `PageContextProvider` | `pages/<page>/_context.tsx`   | Page                   |
| `PageLayout`          | `pages/_app.page.tsx`         | App-wide layout only   |

Cart state (planned) is the first candidate for cross-page state — discuss before adding a provider to `_app.page.tsx`.

## Data Flow

```
getServerSideProps (index.page.tsx)
  └── service (src/services/*.tsx)  ── Get (api/get) ──► Lunika API
        └── props { data, error, filters }
              └── PageContextProvider (_context.tsx, may use hooks)
                    └── PageContent (_components/page-content.tsx)
```

- Catalog pages set `Cache-Control: private, no-store` (prices/stock can change).
- Filters come from the query string and are normalized in `src/utils/`.
- Client-side navigation (search, pagination) uses `router.push` with `catalogHref()`-style helpers.

## API Layer

### Transport: `internals/api/get.ts`

`Get<T>({ endpoint, params })` → axios instance with `API_BASE_URL`, 6s timeout. Returns response data or throws. Only services import it.

### Services: `src/services/*.tsx`

One file per domain. Return `{ status: boolean, data: T | null, message: string }` and **never throw** to callers.

```ts
export const getCatalog = async (filters: CatalogFilters): Promise<ServiceResult<CatalogResponse>> => {
  try {
    const data = await Get<CatalogResponse>({ endpoint: endpoints.list, params })
    return { status: true, data, message: '' }
  } catch {
    return { status: false, data: null, message: 'Coba muat ulang beberapa saat lagi …' }
  }
}
```

The message is Indonesian, user-facing, and never exposes internal errors.

## Routing

- Next.js pages router; route files end in `.page.tsx`
- Dynamic segments use bracket folders (`produk/[slug]/index.page.tsx`)
- Guest order pages (planned) must never put the order token in a URL that can leak (use path + `no-referrer`, avoid third-party scripts)

## Product pages and customizers

`/p/[slug]` (`pages/p/[slug]/`) renders every product. `getServerSideProps` loads the product through `src/services/product.tsx`, which calls `GET /v1/products/:slug` on the API (price, `seoTitle`, `hasCustomization`, `customization`, photos). API 404 → page 404; other failures → error. The `Product` shape is in `src/types/product.d.ts`.

The page chooses the view:

1. `product.hasCustomization` is true **and** the slug is listed in `src/components/molecules/preview/mapping.ts` (`{ slug, preview }`) → the customizer component registered under that `preview` key in `registry.ts` (e.g. the 3D preview).
2. Otherwise → `DefaultProductView` (photo carousel, info, price, add to cart).

H1 and description are rendered server-side for SEO in both cases.

Add a customizable product:

- Create `src/components/molecules/preview/<slug>/` with a default export `ComponentType<CustomizerProps>` (`{ product }`). It owns its own state, options, price estimate, and cart item.
- Register it in `registry.ts` under its preview name (use `next/dynamic` with `ssr: false` for WebGL), then add `{ slug, preview }` to `mapping.ts`.
- Product slug renamed? Only edit `slug` in its `mapping.ts` row; the preview name and component stay untouched.
- Reuse the shared building blocks in `src/components/molecules/product/` (`ProductStage`, `ProductFooter`, `ProductDrawer`, `PhotoCarousel`) and `useStageVars` so layout, icons, drawers, and footer stay consistent.
- Pricing config comes from the product (`price`, `customization`), never hard-coded in the component. Prices computed in the browser are estimates; the server must recompute at checkout.

### Customizer yang ada

| `preview` | Slug (di `mapping.ts`) | Isi |
| --- | --- | --- |
| `clicker-keychain` | `clicker-keychain` | Clicker berkeycap: teks (A–Z/0–9), warna keycap/rumah/huruf |
| `name-keychain` | `name-keychain` | Papan nama: teks (huruf besar/kecil + spasi, maks 12), font (5 pilihan di `name-keychain/utils/fonts.ts`), warna badan, warna font (gantungan ikut warna font) |

Bagian yang dipakai bersama ada di `src/components/molecules/preview/shared/`: `keychain-hardware.ts` (ring lobster, rantai, kait; geometri dibuat sekali per viewer), `filaments.ts` (default warna dari daftar filament, label), `swatch-group.tsx` (pilihan warna). Papan ketik di drawer ada di `src/components/molecules/product/text-keyboard.tsx` (opsi `mixedCase`, `allowSpace`).

`name-keychain` membangun model dari kontur font: `utils/name-plate.ts` memecah huruf jadi poligon, memperlebar kontur (`clipper-lib`) menjadi dasar papan, menambah telinga berlubang di kiri; huruf diekstrusi timbul di atasnya. Font baru: salin woff + lisensi OFL ke `public/fonts`, tambahkan di `fonts.ts` dan `@font-face` di `main.css`.

## Checkout dan ongkir

`/checkout` membaca barang terpilih dari `sessionStorage` (`utils/checkout.ts`) dan alamat dari `localStorage`. Pencarian lokasi dan tarif ongkir dipanggil dari browser ke `pages/api/shipping/*` (perantara Next.js ke API Lunika lewat `Get`/`Post` dari `api/get` dan `api/post`), karena `API_URL` hanya ada di server. Berat dihitung server dari produk (klien hanya mengirim slug dan jumlah); tarif disimpan di cache database API dan disegarkan harian. Harga di toko selalu perkiraan; total final dihitung ulang server saat pesanan dibuat (belum diimplementasikan).


## Pencarian tempat di peta checkout

Drawer `pin-picker.tsx` memakai `useMapSearch` untuk pencarian manual dan `useAddressMapCenter` untuk arah awal sekitar kelurahan/kecamatan + kota alamat tersimpan. Pin tersimpan selalu didahulukan; posisi hasil area tidak otomatis menjadi titik rumah. Hook memanggil `src/services/maps.tsx` ke POST `/api/maps/search`, yang meneruskan ke Photon dengan filter negara ID, cache memori terbatas, dan timeout. Endpoint provider dapat diganti lewat `PHOTON_API_URL` (server-only); data penerima dan alamat jalan tidak dikirim otomatis. Jika provider gagal, penandaan manual/geolocation tetap tersedia.

## Thumbnail desain di keranjang

Customizer memakai `usePreviewSnapshot` untuk menyimpan fungsi capture dari viewer melalui ref. Viewer membuat thumbnail dengan `shared/capture-thumbnail.ts` (render target 240×320, pose depan, bingkai seluruh objek, tanpa preserveDrawingBuffer); teks/font yang belum selesai dibangun tidak dicapture. Beralih ke foto mengingat thumbnail sebelum viewer unmount. Item keranjang memiliki `previewImage` opsional berupa data URL lokal; foto produk tetap disimpan di `image` untuk fallback. Keranjang dan checkout mendahulukan previewImage. Gagal menyimpan karena kuota mencoba menambahkan item tanpa thumbnail, tanpa mengubah item lama.
