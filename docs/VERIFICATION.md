# Foundation verification, 5 December 2026

Scope: current Next.js catalog shell with Tailwind CSS 4 and shadcn/ui. This is not a completed checkout flow. No database credentials are configured locally; catalog currently shows its unavailable state.

## Observed checks

- PASS: independent npm install and production Next.js Webpack build, including TypeScript checks.
- PASS: brand link and Beranda navigate to /; Katalog opens /produk.
- PASS: search submits `tempat pensil` to /produk?search=tempat+pensil and retains the input.
- PASS: Coba lagi opens the catalog and preserves search parameters.
- PASS: unknown route shows the 404 screen; Buka katalog returns to /produk.
- PASS: keyboard Tab from the brand link reaches the labeled search input and shows a focus indicator.
- PASS: rendered input and button have shadcn data-slot attributes and 48px heights.
- PASS: latest Tailwind catalog at effective widths 320, 375, and 700px has no horizontal overflow. At 375px, the bottom navigation stays separate from the last content. Measured store width is exactly 700px at a 1440px viewport.
- PASS: Chrome console error scan after the catalog/navigation checks returned no errors.
- Conditional catalog categories, pagination, product data, empty inventory, and successful API responses need live application credentials before browser verification. Their source states exist; they have not been presented as live-tested.

## Antislop delivery gate for the shell

- R-02 PASS: no em dash in authored customer copy.
- R-03 PASS: measured narrow viewports have no horizontal overflow; rendered input/buttons are 48px high.
- R-17 PASS: no invented statistics.
- R-18 PASS: no testimonials or invented people.
- R-23 PASS: header uses the user-supplied Lunika horizontal logo; favicon comes from the original icon. No generated brand asset, avatar, or fake product image.
- R-24 PASS: rendered navigation and recovery links resolve to implemented pages.
- R-25 PASS: calculated contrast: muted #655447 on ivory 6.94:1, muted on beige 5.81:1, dark #36291f on beige 11.32:1, ivory on primary #9d3f27 6.37:1.
- R-26 PASS: all controls visible in the current unavailable state have observed navigation or search behavior.
- R-27 PASS: Suspense loading, unavailable, and empty inventory states are implemented; loading and unavailable states observed.
- R-28 PASS: no speculative FAQ.
- R-32 PASS: native links/form controls and keyboard focus observed.
- R-33 PASS: UI source edited directly; shadcn source fetched by its official CLI.
- R-34 PASS: fixed light theme; dark variants require an explicit .dark ancestor and cannot follow OS preference accidentally.
- R-35 PASS: production build and available-control click-through recorded above.
- R-36 PASS: no invented security, compliance, or performance claims.
- R-37 PASS: DESIGN.md records brief-derived direction and ENERGY 2 / RHYTHM 2 / MOTION 1.
- R-38 PASS: inventory remains honest; no fake product/pricing data.
- R-39 PASS: semantic landmarks, Indonesian lang, page titles, field label, cursor affordances, and reduced-motion rule are in source.
- R-40 PASS: catalog images reserve square dimensions; no remote font or render-blocking third-party script added. Field performance was not measured.
- R-01 PASS: flat studio palette; no gradients/glows.
- R-04 PASS: no decorative icon set.
- R-06 PASS: system rounded sans chosen for friendly small-screen readability; no remote font dependency.
- R-07 PASS: no background grid or decorative pattern.
- R-08 PASS: no decorative arrows.
- R-09 PASS: no promotional pill badges.
- R-10 PASS: no glass effects.
- R-12 PASS: small shadcn input shadow separates editable fields; purpose recorded in DESIGN.md.
- R-13 PASS: no glows.
- R-14 PASS: no feature-card filler.
- R-19 PASS: hover/press feedback only, with reduced motion supported.
- R-22 PASS: no stock illustration.
- Liveliness PASS: compact brand, varied intro/catalog spacing, terracotta recovery action, and repeated softened asymmetric panels follow the declared dials.
- C-1..C-5 PASS: decisions recorded, available controls exercised, content-based layout, responsive shell, and no fabricated claims.
- R-05/R-11/R-15/R-16/R-20/R-21/R-29/R-30/R-31 PASS: catalog-first layout, varied corners, specific actions, no marketing buzzwords, fixed studio palette, and written design reasons. No borrowed product layout.

## Limits

No real product assets, browser login, successful catalog fetch, cart, checkout, receipt upload, production deployment, or end-to-end order lifecycle has been verified. See API repository docs/STATUS.md for remaining milestones.

## Supplied logo and favicon

- PASS: copied all three original PNGs into public/brand; source files are unchanged.
- PASS: original horizontal logo loads in the header at 160 × 61 CSS pixels on a 320px viewport; no horizontal overflow.
- PASS: logo link returns from /produk to / and retains an accessible name.
- PASS: rendered head references favicon.ico, 16px/32px PNG icons, and the 180px Apple touch icon. File inspection recognizes ICO frames and PNG dimensions.
- PASS: standalone production build and TypeScript checks passed after adding assets/metadata.
- PASS: existing studio direction preserved; header cream matches the supplied logo canvas. No new logo artwork was created.

## Halaman percobaan /p/clicker-keychain (three.js)

- Halaman sementara untuk menguji pratinjau 3D prosedural (tanpa file GLB): rumah per tombol dengan tepi bergelombang dan satu kantong per keycap, keycap kotak membulat dengan huruf tebal timbul, cincin gantungan datar menyatu di ujung lalu kait lobster kecil, 2 mata rantai, dan ring lobster bulat. Warna keycap, rumah, dan huruf dipilih terpisah. Ukuran dari `_utils/dimensions.ts` dipakai model dan info di halaman: panjang = 2,5 + (n−1) × 2,35 + 0,9 cm, lebar 2,5 cm, tinggi 2,4 cm (1 tombol 3,4 cm; 5 tombol 12,8 cm, cocok dengan data acuan). Huruf dibuat dari outline font Fredoka (OFL, `public/fonts/fredoka-700.woff`) lewat `opentype.js`, lalu di-extrude di `three`. Hanya Latin A–Z dan 0–9, maksimum 10 karakter. Dimuat dengan `dynamic(..., { ssr: false })`.
- PASS: `npm run typecheck` dan `npm run build`.
- PASS (lokal, browser pane): render awal, ketik nama (rebuild live), kosongkan (state kosong), pilih warna, putar 360° dengan drag, tekan huruf (turun lalu kembali), 375px tanpa overflow horizontal dengan 10 huruf.
- NOT VERIFIED: perangkat HP sungguhan (sentuh/pinch), performa di HP kelas bawah, perilaku saat WebGL tidak ada (hanya baca kode), dan kemiripan dengan hasil cetak asli.
- Lisensi: model MakerWorld yang jadi acuan berlisensi Personal Use; hak jual cetak butuh langganan Patreon desainernya. Sebelum dijual, pakai desain sendiri atau lisensi komersial.

- Suara klik: `public/sounds/click.wav` (file dari pemilik, WAV 24-bit mono 96 kHz, 0,53 detik, 150 KB) diputar saat keycap ditekan, satu salinan per tekanan. PASS: file ter-decode di browser (durasi 0,53 s tanpa error) dan `play()` terpanggil hanya saat tombol terkena. NOT VERIFIED: suaranya terdengar (event uji tidak dihitung sebagai gestur pengguna), dan perilaku di Safari/iOS (WAV 24-bit 96 kHz dan aturan autoplay).

## Header dan tata letak /p/clicker-keychain (mengikuti pola Sira Studio)

- Header store: label "Dicetak untuk keseharian." dihapus; ikon keranjang (lucide `ShoppingCart`) di kanan menuju `/keranjang`, halaman kosong yang jujur ("Keranjang masih kosong"). Belum ada logika keranjang, badge jumlah, atau item.
- `/p/clicker-keychain`: viewer 3D paling atas (lebar penuh, 3:4 di HP, 4:3 di layar lebar), di atasnya nama yang diketik, chip "Contoh: ketik namamu" (hilang setelah mengetik), ukuran, tombol suara klik (mute) dan layar penuh. Opsi bernomor di bawah: 01 Teks, 02 Warna keycap, 03 Warna rumah, 04 Warna huruf. Layar potret menyusun huruf ke bawah (kolom) dengan gantungan di atas; layar lebar menyusun baris.
- PASS: typecheck dan build. PASS (lokal, browser pane): HP 375px dan desktop tanpa overflow horizontal, ganti layout kolom/baris, toggle suara, tombol layar penuh tampil, label lama tidak ada.
- NOT VERIFIED: layar penuh benar-benar masuk/keluar (belum diklik), perangkat HP sungguhan, Safari/iOS (layar penuh tidak didukung iPhone, tombolnya disembunyikan bila tidak tersedia), harga dan tombol tambah ke keranjang (belum ada).

## SEO dan suara selalu aktif (/p/clicker-keychain)

- Judul "Gantungan Kunci Clicker Custom Nama | Lunika Studio" (51 karakter), deskripsi 146 karakter, plus Open Graph dasar (`og:title`, `og:description`, `og:type`, `og:locale`, `og:site_name`) dan H1 yang sama dengan judul. Teksnya satu sumber di `_utils/seo.ts`. PASS: tag muncul di HTML dari server, bukan hanya setelah JS jalan.
- Robots masih `noindex, nofollow` dari `_app.page.tsx` (sengaja, karena belum ada domain produksi); halaman belum akan muncul di mesin pencari. Canonical, `og:image`, dan structured data (Product) belum ada karena butuh domain, foto produk, dan harga.
- Suara klik sekarang selalu aktif: tombol mute dihapus. Suara tetap hanya berbunyi saat pengguna menekan tombol (aturan autoplay browser). NOT VERIFIED: terdengar di perangkat sungguhan.

## Footer produk, harga, dan keranjang (/p/clicker-keychain, /keranjang)

- Footer tetap di bawah mengikuti pola Sira Studio: tab opsi (Teks, Keycap, Rumah, Huruf) yang membuka panel di atasnya, lalu baris harga + tombol "Tambah ke keranjang" (jadi "Ketik nama" dan membuka panel Teks bila teks kosong). Viewer mengisi sisa layar di antara header dan footer dan menyusut saat panel dibuka. Navigasi bawah global disembunyikan di halaman ini (`PageLayout hideNav`).
- Harga (`_utils/pricing.ts`): Rp 20.000 untuk karakter pertama + Rp 5.000 per karakter berikutnya (4 karakter = Rp 35.000, 5 = Rp 40.000). Bilangan bulat rupiah via `formatCurrency`. Perkiraan di browser: server HARUS menghitung ulang saat checkout (belum ada). Interpretasi "dasar mencakup karakter pertama" perlu dikonfirmasi pemilik; alternatif (dasar + 5.000 untuk semua karakter) cukup mengubah satu fungsi.
- Keranjang sementara di `localStorage` (`lunika-cart-v1`, `src/utils/cart.ts`, hook `useCart`): tambah, ubah jumlah (1–99), hapus, badge jumlah di header, halaman `/keranjang` dengan total perkiraan dan catatan "Checkout belum tersedia". Gagal menyimpan (mis. penyimpanan diblokir) memunculkan toast error. Feedback memakai Sonner (`<Toaster />` di `_app.page.tsx`, posisi atas tengah).
- PASS: typecheck dan build. PASS (lokal, browser pane): HP 375px dan desktop tanpa overflow; panel opsi membuka/menutup; ganti warna; harga mengikuti jumlah huruf; tambah ke keranjang → toast, badge, data tersimpan; halaman keranjang menampilkan item, ubah jumlah memperbarui total dan badge.
- NOT VERIFIED: tombol hapus item di keranjang (belum diklik), toast dengan tombol "Lihat keranjang" saat diklik, perangkat HP sungguhan, keranjang di mode privat/penyimpanan diblokir, sinkronisasi antar tab, dan semua logika server (harga, checkout, ongkir) yang belum ada. Harga belum disimpan di database atau divalidasi API.

## Revisi: tombol melayang + bottom sheet (/p/clicker-keychain)

- Tab opsi di footer dihapus. Dua tombol melayang di pojok kanan bawah viewer: **Teks** dan **Warna**. Menekannya membuka bottom sheet (komponen `Sheet` shadcn, `modal={false}`): tanpa overlay, tidak menutup saat viewer disentuh, duduk tepat di atas footer harga, dan viewer menyusut mengikuti tinggi sheet. Sheet Teks berisi input nama (fokus otomatis; Enter menutup). Sheet Warna berisi tiga grup: keycap, rumah, huruf. Footer hanya harga + tombol keranjang. Label petunjuk di bawah viewer dihapus.
- Catatan CLI shadcn: `sheet` juga menulis `import { cn } from "cn"` dan menambah paket npm `cn`; sudah diperbaiki (`@/utils/classname`) dan paketnya dihapus.
- PASS: typecheck, build. PASS (lokal, browser pane, 375px): sheet Warna dan Teks terbuka/menutup, sheet tetap terbuka saat memilih warna, ganti tombol Teks↔Warna mengganti isi, Enter menutup sheet Teks, harga mengikuti jumlah huruf, tambah ke keranjang → toast + badge.
- NOT VERIFIED: desktop setelah revisi ini, gestur geser-ke-bawah untuk menutup sheet (tidak ada; ditutup lewat tombol X atau Escape), sheet Warna butuh scroll di layar pendek (tinggi maksimum 45% layar), keyboard layar HP menutupi sheet Teks, dan perangkat sungguhan.

- Perbaikan sheet Warna: sheet memakai `Sheet` shadcn (bukan Drawer/vaul) dengan override `className` (tanpa overlay, di atas footer, maks. 45% layar). Konten sebelumnya lebih tinggi dari batas itu sehingga "Warna huruf" tersembunyi dan harus di-scroll; sekarang tiap grup warna satu baris yang bisa digeser ke samping (scrollbar disembunyikan, swatch terpilih digulirkan ke tengah barisnya) dan ketiganya muat tanpa scroll vertikal. Bug sementara: `scrollIntoView` ikut menggeser sheet ke samping; diganti `scrollLeft` pada barisnya, plus `overflow-x-hidden` pada sheet.
- Teks default pratinjau sekarang `LUNIKA` (6 karakter = Rp 45.000, ± 15,1 × 2,5 × 2,4 cm).
- PASS (lokal, browser pane 375px): sheet Warna tanpa scroll vertikal, padding kiri benar, posisi sheet tepat di atas footer (diukur 739 = 739 px), swatch terpilih terlihat. NOT VERIFIED: perangkat sungguhan, geser horizontal dengan sentuhan, dan Drawer (vaul) dengan geser-untuk-menutup (belum dipakai).

## Revisi: Drawer (vaul) menggantikan Sheet

- Opsi Teks/Warna sekarang memakai `Drawer` shadcn (vaul, dependensi baru `vaul`), bukan `Sheet`: melayang di atas halaman dengan overlay, handle geser, sudut atas membulat, lebar maksimum 700 px di tengah. `Sheet` tidak dipakai lagi dan filenya dihapus. Karena overlay menutupi halaman, viewer tidak perlu menyusut (state tinggi sheet dan tinggi footer di context dihapus). Isi Warna kembali berupa swatch yang membungkus (bukan baris geser); ketiga grup muat penuh di 375x812.
- Catatan CLI shadcn: `drawer` juga menulis `import { cn } from "cn"` dan menambah paket `cn`; sudah diperbaiki dan paketnya dihapus.
- PASS: typecheck, build. PASS (lokal, browser pane): buka Warna dan Teks, overlay ada, ganti warna tidak menutup drawer, geser ke bawah menutup, klik overlay menutup, Enter di input Teks menutup, input terfokus saat drawer Teks dibuka, desktop 1024 px (drawer 700 px).
- NOT VERIFIED: keyboard layar HP asli saat drawer Teks (vaul punya penanganan sendiri), jendela pendek (isi di-scroll di dalam drawer), tombol Escape, perangkat sungguhan.

- Header drawer: grid 3 kolom `[ruang kosong 44px][judul][tombol tutup 44px]` sehingga judul ("Teks"/"Warna") rata tengah. PASS (lokal, 375px): selisih pusat judul terhadap pusat drawer 0 px di kedua drawer, tombol tutup 16 px dari tepi kanan. Chip "Contoh: ketik namamu" dihapus dari viewer (beserta state `edited`).

- Swatch warna di drawer: tanpa kartu/tombol berbingkai; hanya lingkaran warna (36 px, area sentuh tetap 44 px), yang terpilih diberi ring (`ring-2 ring-primary` dengan offset). Teks nama di viewer digelapkan (`text-foreground/80`). PASS (lokal, 375px): 33 swatch, tiga pilihan terpilih sesuai state, memilih warna lain memindahkan ring, tombol swatch tanpa border. NOT VERIFIED: kontras ring pada setiap warna (dilihat hanya Pink, Putih, Kuning) dan perangkat sungguhan.

## Foto asli (carousel), Info, dan nama produk (/p/clicker-keychain)

- Tombol **Foto asli** (dengan thumbnail foto pertama) di kiri bawah viewer langsung mengganti canvas 3D dengan carousel foto (`Carousel` shadcn + embla, dependensi baru `embla-carousel-react`) yang ukurannya sama dengan viewer; titik pilih, geser, dan panah (≥580 px). Tombol berubah jadi **Kustomisasi** untuk kembali ke canvas 3D (dibuat ulang, bukan disembunyikan, supaya tidak ada WebGL yang jalan di belakang). Teks dan Warna hanya tampil di mode kustomisasi; Info tampil di keduanya.
- Area kiri atas viewer sekarang menampilkan **nama produk** ("Clicker Keychain") dan ukuran (ukuran hanya di mode kustomisasi karena bergantung pada teks).
- Judul, deskripsi, dan catatan harga pindah ke drawer **Info** (tombol Info di kanan bawah). H1 dan deskripsi tetap ada di halaman sebagai `sr-only` untuk SEO dan pembaca layar; halaman tidak lagi bisa di-scroll.
- DUMMY: dua foto di `public/dummy/clicker-photo-*.webp` adalah foto contoh sementara dari pemilik (bukan produk Lunika; hak pakainya belum jelas) dan diberi keterangan "Foto contoh sementara" di carousel. WAJIB diganti dengan foto produk Lunika sebelum rilis.
- Catatan CLI shadcn: `carousel` juga menulis `import { cn } from "cn"`, menambah paket `cn`, dan menimpa `button.tsx` (dipulihkan); semuanya sudah dibereskan.
- PASS: typecheck, build. PASS (lokal, browser pane): HP 375px dan desktop; halaman tidak scroll; drawer Info membuka dengan judul tengah; Foto asli mengganti canvas dengan carousel (375×659, sama dengan viewer), dua foto termuat, titik memindahkan foto, Kustomisasi mengembalikan canvas 3D; panah muncul di desktop.
- NOT VERIFIED: geser dengan sentuhan pada carousel di perangkat sungguhan, foto portrait/ukuran lain (saat ini `object-contain` sehingga ada pita kosong di layar potret), dan sumber foto dari API (belum ada).

- Tata letak tombol melayang: kolom kiri bawah = **Info** di atas **Foto asli**/Kustomisasi (rata kiri, jarak 8 px); kolom kanan bawah = Teks di atas Warna (hanya mode kustomisasi). PASS (lokal, 375px, diukur): Info tepat di atas Foto asli, tidak bertabrakan dengan tombol kanan; typecheck lolos.

## Perilaku 3D baru: menggantung dengan fisika ayunan (/p/clicker-keychain)

- Kamera tetap (OrbitControls dihapus). Keychain berdiri vertikal menghadap kamera, huruf tegak dari atas ke bawah, menggantung dari titik pivot di ujung bawah ring lobster besar. Pohon objek: `tilt` (ayunan, sumbu dunia) → `orient` (berdiri) → `spin` (putar di sumbu panjang) → `model`. Rantai, kait, dan rumah ikut berayun dari pivot; ring besar tetap di posisinya dan hanya berputar di tempat bersama badan.
- Fisika (`clicker-viewer.tsx`): pegas dua sumbu (kiri-kanan dan depan-belakang) dengan redaman (kekakuan 18, redaman 1,4, batas ±0,55 rad) sehingga berosilasi lalu mereda; goyangan kecil saat model baru terpasang.
- Gestur: drag horizontal memutar 360° di sumbu gantung (mengikuti jari lalu meluncur dengan inersia, gesekan 2,6) dan sekaligus mendorong ayunan; drag vertikal mendorong ayunan depan-belakang. Tap tanpa bergeser pada keycap menekan (turun, kembali, plus suara); bergeser lebih dari 8 px membatalkan tekan dan menjadi drag. Roda mouse untuk zoom (0,55–1,5×; belum ada cubit di layar sentuh).
- PASS (lokal, browser pane): tampak depan menggantung vertikal; drag memutar badan sampai tampak samping dengan ring ikut berputar; ayunan mereda dan kembali tegak; tap pada keycap memicu suara klik sekali; drag horizontal tidak memicu suara tambahan; HP 375px dan desktop; typecheck dan build lolos. `setPointerCapture` dibungkus try/catch.
- NOT VERIFIED: rasa gestur di sentuhan nyata (nilai kekakuan, redaman, dan gesekan masih tebakan yang perlu disetel di perangkat), cubit untuk zoom, performa HP kelas bawah, benda berhenti di sudut putar sembarang (belum ada pengembalian ke tampak depan), keycap yang tertutup saat badan sedang menyamping (tampak samping sulit ditekan), dan hasil bila teks sangat panjang (10 karakter).

- Tombol Info, layar penuh, dan Foto asli/Kustomisasi dipindah ke kanan atas viewer, hanya ikon (44 px, `aria-label` dan tooltip), berurutan dari atas: **Info → Layar penuh → Foto**. Teks dan Warna tetap di kanan bawah (mode kustomisasi). Kolom kiri bawah kosong. PASS (lokal, diukur di 375px): ketiga ikon sejajar di x=319 dengan jarak 52 px dan urutan benar, tidak ada teks di tombolnya, toggle mode memunculkan carousel dan label Kustomisasi, Info membuka drawer. Layar penuh hanya tampil bila didukung browser, jadi urutannya bisa menjadi Info → Foto di perangkat tertentu (mis. iPhone).

## Refactor: preview jadi komponen terpisah + halaman produk dinamis `/p/[slug]`

- Preview 3D beserta opsi, harga, dan keranjang clicker dipindah ke `src/components/molecules/preview/clicker-keychain/` (komponen mandiri, default export `ComponentType<CustomizerProps>`). Bagian umum dipisah ke `src/components/molecules/product/` (`ProductStage`, `ProductFooter`, `ProductDrawer`, `PhotoCarousel`, `DefaultProductView`) dan hook `useStageVars`, supaya produk kustom berikutnya memakai kerangka yang sama.
- `src/components/molecules/preview/mapping.ts` adalah file pemetaan `{ slug, preview }` (satu-satunya penghubung slug produk ke preview; ganti slug cukup ubah `slug` di barisnya), dan `registry.ts` memetakan nama preview → komponen (dimuat lazy, `ssr: false`). Halaman `pages/p/[slug]/` memakai komponen kustom hanya bila `product.hasCustomization` true **dan** slug ada di `mapping.ts`; selain itu `DefaultProductView` (carousel foto, Info, harga, keranjang). Halaman statis `pages/p/clicker-keychain` dihapus; URL `/p/clicker-keychain` tetap sama.
- Data produk: `src/services/product.tsx` memanggil `GET /v1/products/:slug` (sebelumnya dummy). Diuji hanya terhadap API tiruan lokal (produk `clicker-keychain`): 200 + H1/title dari `seoTitle`, slug tak dikenal 404, error 500 dari API → 500. NOT VERIFIED: terhadap API + database Supabase sungguhan (belum ada produk di DB; form produk di dashboard belum ada) dan foto dari Supabase Storage.
- Item keranjang kini memakai `product.name` ("Clicker Keychain") dan `summary` tampil apa adanya ("Teks: LUNIKA"), disembunyikan bila kosong (produk tanpa kustomisasi).
- PASS: typecheck dan build (`/p/[slug]` dinamis). PASS (lokal): `/p/clicker-keychain` 200 dengan `<title>`, deskripsi, og, dan H1 dari server; `/p/tidak-ada` 404; komponen kustom berjalan penuh dari lokasi baru (3D menggantung, ikon Info/layar penuh/foto, Teks/Warna, drawer Info dengan harga dari data produk, harga Rp 45.000 untuk LUNIKA, tambah ke keranjang). Jalur cadangan diuji dengan `hasCustomization: false` sementara (lalu dikembalikan): carousel foto tanpa canvas, hanya Info dan layar penuh, harga Rp 20.000, item keranjang tanpa opsi.
- NOT VERIFIED: produk kustom kedua (registry baru hanya berisi satu entri), slug terdaftar tetapi `hasCustomization` salah/hilang dari API sungguhan, data dari API (belum ada), `DefaultProductView` di desktop dan perangkat sungguhan, dan kegagalan memuat produk (`getServerSideProps` melempar error bila `status` false; belum ada halaman error khusus).

- File pemetaan (`preview/mapping.ts`): diuji dengan mengganti slug produk dummy menjadi `clicker-baru` (sementara, sudah dikembalikan): tanpa baris mapping untuk slug itu halaman jatuh ke carousel foto tanpa canvas dan tanpa Teks/Warna; setelah `slug` di baris mapping diubah menjadi `clicker-baru` canvas 3D, Teks, dan Warna kembali muncul. Bila mapping menunjuk nama preview yang belum ada di `registry.ts`, mode dev mencetak peringatan di console dan halaman memakai tampilan foto. NOT VERIFIED: peringatan itu (belum dipicu), dan mapping untuk lebih dari satu preview.

## Warna dari filament (API)

- Pilihan warna preview clicker sekarang dari `GET /v1/filaments` (`getServerSideProps` → `ProductPageProps.filaments`); daftar `COLORS` hardcoded dihapus. Pilihan disimpan per id filament, sehingga "Putih PLA" dan "Putih PETG" (hex sama) tidak ikut terpilih bersamaan. Keranjang menyimpan nama + jenis + hex (`Hijau Stabilo · PETG`).
- PASS (lokal, API tiruan): drawer menampilkan 4 filament tiruan, tiap grup memilih independen, default Pink/Pink/Putih, item keranjang memuat nama·jenis dan hex. Tanpa filament aktif halaman jatuh ke tampilan foto (tanpa Teks/Warna), H1 tetap ada.
- NOT VERIFIED: terhadap API + DB sungguhan; tampilan 375px untuk daftar swatch yang panjang (>11 warna); default Pink/Putih bergantung pada nama filament (jatuh ke filament pertama/kedua bila tidak ada).

## Papan ketik di drawer Teks

- Kolom nama sekarang hanya-baca (`readOnly`, `inputMode="none"`), jadi papan ketik bawaan ponsel tidak muncul dan tampilan tidak tergeser. Drawer memuat papan ketik sendiri (`text-keyboard.tsx`: angka 0–9, huruf A–Z, hapus; drawer Teks dan Warna punya tombol teks "Simpan" di kanan atas judul (menutup drawer; perubahan sudah berlaku langsung), drawer Info tanpa tombol di header dan ditutup dengan geser/ketuk overlay/Esc; `ProductDrawer` punya prop `action`: `close` (X, bawaan), `save`, `none`). Papan ketik fisik tetap bisa mengetik di kolom itu (huruf/angka, Backspace, Enter).
- PASS (browser pane, 375 px): tata letak papan ketik muat; hapus semua karakter lalu mengetik; batas 10 karakter menonaktifkan tombol huruf; hapus nonaktif saat kosong; papan ketik fisik mengetik dan menghapus. NOT VERIFIED: di iPhone/Android sungguhan (apakah keyboard bawaan benar-benar tidak muncul dan tampilan tidak bergeser), dan keterjangkauan tombol (lebar tombol sekitar 31 px, tinggi 44 px).

## Loading pratinjau

- Teks "Memuat pratinjau…" diganti spinner shadcn (`components/ui/spinner.tsx`, `aria-label="Memuat pratinjau"`, `role="status"`) di tengah kanvas. PASS (browser pane): spinner muncul saat memuat dengan animasi `spin`, teks lama tidak ada. NOT VERIFIED: tampilan di perangkat sungguhan. Teks "Memuat produk…" di katalog tidak diubah.

## Umpan balik tombol papan ketik

- Tombol yang diketuk menyala (latar `bg-primary`, huruf `text-primary-foreground`) sejak `pointerdown` dan tetap menyala minimal 120 ms setelah dilepas, jadi ketukan cepat pun terlihat (`text-keyboard.tsx`; tanpa transisi supaya instan).
- PASS (browser pane, klik sungguhan + MutationObserver): kelas menyala terpasang saat diketuk dan dilepas ±128 ms kemudian; huruf tetap masuk; warna hasilnya (latar terakota, huruf krem) diperiksa dengan menambahkan kelas yang sama secara manual. NOT VERIFIED: tampilan animasi/frame sungguhan (pane ini tidak menjalankan frame animasi sehingga warna terhitung belum terbaca di tengah ketukan) dan perasaan umpan balik di layar sentuh sungguhan.

## Model telinga gantungan

- Telinga yang tadinya cincin tipis (torus, tebal 2,6 mm) diganti tab tebal (`createLugGeometry` di `clicker-viewer.tsx`): stadium selebar ±12,4 mm, tinggi 5 mm (diturunkan dari 6 mm supaya muat di dalam kait lobster), tepi dibevel, pangkalnya masuk 1,5 mm ke dinding rumah sehingga menyatu dengan badan, lubang bulat berdiameter 4,4 mm. Kait lobster, rantai, dan ring besar disejajarkan ke tengah telinga; ujung telinga tetap 8,8 mm di luar rumah (`LUG_EXTENT`), jadi angka ukuran tidak berubah. Warna telinga mengikuti warna rumah.
- PASS (browser pane, 375 px, tampak atas): telinga menyatu dengan rumah, lubang terlihat, kait masuk ke lubang. NOT VERIFIED: tampak samping saat diputar (ketebalan 6 mm dan kait melingkari dinding telinga), ayunan fisika setelah perubahan titik pivot ring (digeser 1,2 mm di kedalaman), dan di perangkat sungguhan. Acuan foto menunjukkan telinga di sudut dengan lubang searah sumbu lain; model ini telinga di tengah ujung.

## Gantungan model lobster

- Gantungan dibuat ulang mengikuti acuan "keychain clasp lobster": ring lobster besar (diameter luar ±18 mm) dengan pangkal berbentuk hati, tuas pembuka di samping, dan mata kecil tempat rantai menggantung; tiga mata rantai bergantian bidang; kait lobster kecil (13 × 9,2 mm, gemuk di ujung yang mengait dan mengecil ke mata kait) yang masuk ke lubang telinga. Ring besar tetap jadi titik gantung (tidak ikut berayun, hanya berputar bersama badan); pivot sekarang di mata ring.
- PASS (browser pane, 375 px): tampak depan menunjukkan ring, pangkal hati, tuas, rantai, dan kait masuk ke lubang; setelah diputar ±45° kait terlihat melingkari dinding telinga. NOT VERIFIED: bentuk kait lobster dari dekat (dari depan terlihat dari samping karena bidangnya searah lubang), ayunan dengan pivot baru, perangkat sungguhan. Warna gantungan (ring, rantai, kait) mengikuti warna rumah dengan bahan enamel (metalness 0,2); PASS: pink saat rumah pink, ikut hitam saat warna rumah diganti hitam.

## Name keychain (preview 3D papan nama)

- Produk baru dengan slug `name-keychain` (dipetakan di `preview/mapping.ts`, komponen `preview/name-keychain`). Pelanggan mengatur: teks (huruf besar/kecil dengan tombol kapital, spasi, maks 12 karakter), font (Bulat, Tulisan tangan, Retro, Tebal, Komik), warna badan, dan warna font; gantungan lobster ikut warna font. Papan = dasar yang mengikuti kontur teks (offset 2,4 mm) setebal 3 mm dengan huruf timbul 2 mm (mengikuti file referensi ParametricModelMaker) dan telinga berlubang di kiri; digantung dari telinga sehingga teks terbaca dari atas ke bawah (seperti clicker, bagian atas ring tidak ikut berayun). Perilaku 3D sama dengan clicker: ayunan, putar 360° dengan inersia, zoom roda; ketuk menyentil ayunan. Harga: `price` produk untuk karakter pertama + `pricePerExtraCharacter` per karakter berikutnya, spasi tidak dihitung.
- PASS (browser pane, 375 px, API tiruan lokal karena produk belum ada di database): papan tampil untuk 6 dan 12 karakter, ganti font (Bulat → Tulisan tangan), ganti warna badan dan warna font (gantungan ikut), putar dengan geser (ketebalan huruf timbul terlihat), papan ketik (kapital otomatis di awal dan setelah spasi, tombol kapital sekali pakai, spasi ganda ditolak, batas 12 karakter menonaktifkan tombol), `npm run typecheck` dan `npm run build`. Clicker diperiksa ulang setelah refactor (gantungan, papan ketik, tampilan sama).
- NOT VERIFIED: produk `name-keychain` di database/dashboard (harus dibuat: slug `name-keychain`, harga, `hasCustomization` aktif, tambahan per karakter); ukuran dan harga final; spasi di tengah nama (jembatan pengikat dasar); font dengan huruf yang terpisah jauh; angka dan tanda baca selain huruf/angka/spasi (papan ketik membatasi); perangkat sentuh sungguhan; performa di ponsel lama (clipper dijalankan di thread utama tiap huruf berubah); foto asli.
- Dependensi baru: `clipper-lib` (offset poligon), font `@fontsource/{pacifico,lobster,anton,bangers}` (berkasnya disalin ke `public/fonts` dengan lisensi OFL), shadcn `toggle-group`.

- Telinga name keychain dikecilkan (jari-jari 3,9 mm, lubang 1,7 mm, dinding sekitar 2,2 mm; sebelumnya 5,2 dan 2 mm) supaya mirip lingkaran kecil di foto acuan. PASS (browser pane, tampak dekat): lubang tetap dilalui kait lobster.

## Katalog: kartu produk bisa diklik, hero beranda dihapus

- Kartu produk di beranda dan `/produk` (`catalog-content.tsx`) sekarang berupa tautan ke `/p/<slug>` (seluruh kartu: foto, nama, harga); teks placeholder "Detail dan pemesanan segera tersedia." dihapus. Foto dalam tautan memakai `alt=""` karena nama produk sudah ada di tautan yang sama. Hero "Bentuk kecil. Ide yang dekat." dihapus dari beranda; judul halaman beranda sekarang h1 "Di rak Lunika".
- PASS (browser pane, 375 px, API lokal dengan data database): beranda tanpa hero, dua kartu bertautan ke `/p/name-keychain` dan `/p/clicker-keychain`, ketuk kartu membuka halaman produk. NOT VERIFIED: tampilan desktop, dan navigasi keyboard (fokus terlihat lewat `focus-visible` ring).

## Beranda dan katalog ala toko online

- Beranda: kolom pencarian (formulir GET ke `/produk`, jalan tanpa JavaScript) dan kategori sebagai deretan tombol yang bisa digeser, lalu grid produk 2 kolom (3 kolom di lebar ≥ 580 px). Tiap produk adalah `Card` shadcn: foto persegi, nama (maks 2 baris), "Mulai dari" + harga tebal, `Badge` ketersediaan, dan tombol "Lihat" (terakota). Tautan tombol meregang ke seluruh kartu (`after:absolute after:inset-0`), jadi kartu utuh bisa diketuk. Komponen sama dipakai di `/produk`. shadcn `card` dan `badge` ditambahkan.
- Bug yang ketemu saat uji: tombol punya `active:translate-y-px`; transform itu menjadikan tombol acuan posisi lapisan tautan sehingga lapisan menyusut seukuran tombol saat ditekan dan ketukan di foto tidak jadi klik. Diperbaiki dengan `active:translate-none` pada tombol itu.
- PASS (browser pane, 375 px dan 768 px, data dari database lokal): kartu tampil rapi dengan harga sejajar, ketuk tombol "Lihat" dan ketuk foto membuka halaman produk. NOT VERIFIED: perangkat sentuh sungguhan, kategori yang banyak (geser horizontal), kartu dengan nama panjang dan foto asli, tampilan desktop lebar, keadaan habis stok.

## Kartu sederhana, tanpa navigasi bawah

- Navigasi bawah global (Beranda/Katalog) dihapus; header dengan logo dan keranjang tetap, dan `/produk` dicapai lewat pencarian di beranda. `PageLayout` memakai prop `flush` (halaman produk, tanpa jarak bawah) menggantikan `hideNav`.
- Kartu katalog disederhanakan: foto, nama, "Mulai dari" + harga, tombol "Lihat"; sudut `rounded-md` (sebelumnya `rounded-xl`), tanpa bayangan. Label ketersediaan ("Dicetak sesuai pesanan, produksi sekitar N hari.") pindah ke drawer Info di halaman detail (clicker, name keychain, dan tampilan bawaan); `Product` kini punya `availability` dan `productionDays` dari API.
- PASS (browser pane, 375 px): beranda tanpa navigasi bawah dengan dua kartu sederhana; drawer Info Name Keychain memuat deskripsi, "Dicetak sesuai pesanan, produksi sekitar 3 hari.", dan keterangan harga; `npm run typecheck`. NOT VERIFIED: halaman keranjang tanpa navigasi bawah (belum dibuka lagi), `npm run build` untuk perubahan ini, dan jalur kembali ke beranda dari halaman produk selain logo di header.

## Tombol kembali di halaman produk

- Tombol ikon panah (bulat, sama gayanya dengan ikon di kanan) di sebelah kiri judul produk (`ProductStage`), tautan ke beranda; berlaku untuk semua halaman produk (clicker, name keychain, tampilan bawaan). Dibutuhkan karena navigasi bawah dihapus. PASS (browser pane, 375 px): tombol di sebelah judul dan ukuran, ketuk membuka beranda. NOT VERIFIED: judul panjang (terpotong dengan elipsis), layar penuh, dan perangkat sentuh sungguhan. Tombol selalu ke beranda (bukan riwayat browser).

## Perbaikan font Komik dan shadow input

- Bug: memilih font Komik (Bangers) membuat pratinjau error "Pratinjau 3D belum bisa ditampilkan". Penyebab: `font.getPath` di opentype.js memproses substitusi huruf kontekstual (GSUB lookup 6 format 2) yang belum didukung dan melempar error. `name-plate.ts` sekarang menata huruf sendiri (`charToGlyph`, `advanceWidth`, kerning dengan try/catch) tanpa fitur substitusi, sehingga font lain dengan fitur serupa juga aman. Galat pembuatan model sekarang dicetak ke console saat development.
- Input teks di drawer (clicker dan name keychain) memakai latar kartu dan `shadow-md` agar terlihat jelas, selaras dengan tombol papan ketik.
- PASS (browser pane, 375 px, data database): kelima font (Bulat, Tulisan tangan, Retro, Tebal, Komik) menghasilkan model tanpa error; tampilan Komik diperiksa langsung ("LUNIKA" huruf kapital karena font ini hanya punya huruf kapital); typecheck. NOT VERIFIED: `npm run build` untuk perubahan ini, kerning pada font yang tabelnya tidak terbaca, dan perangkat sentuh sungguhan. Ligatur font script (mis. "ff") tidak diterapkan karena substitusi dimatikan.

## Halaman keranjang

- Tombol kembali (ikon panah bulat) di sebelah judul: ke halaman sebelumnya bila ada riwayat, selain itu ke beranda. Kartu barang dipadatkan (kartu sendiri-sendiri, `p-3`, jarak `gap-2`, bukan satu kartu besar). Susunan kartu: baris 1 kotak centang (pojok kiri atas, shadcn `Checkbox`, area ketuk 44 px) + foto produk + nama dan ringkasan; baris 2 daftar varian ke bawah; baris 3 harga di kiri dan jumlah di kanan, tombol hapus di pojok kanan atas kartu (jauh dari tombol jumlah supaya tidak salah ketuk) (tombol jumlah dan hapus 32 px atas permintaan pemilik; lebih kecil dari target ketuk 44 px yang jadi pedoman di `docs/DESIGN.md`); barang yang ditambahkan sebelum fitur ini tidak punya foto dan memakai ikon pengganti. Foto disimpan di barang keranjang (`image`, dari foto pertama produk saat ditambahkan), sehingga foto yang kemudian diganti di dashboard tidak ikut berubah di keranjang lama.
- Bilah bawah mengambang (fixed): "Semua" (pilih semua, keadaan setengah terpilih), total dan jumlah barang yang DIPILIH saja, dan tombol Checkout. Semua barang terpilih secara bawaan; barang baru otomatis terpilih; pilihan tidak disimpan (hilang saat halaman dimuat ulang). Checkout belum tersedia: tombol menampilkan pemberitahuan dan tidak mengubah keranjang; tombol nonaktif bila tidak ada barang terpilih.
- PASS (browser pane, 375 px, data keranjang uji yang sudah dihapus): total 76.000 untuk 4 barang; batalkan barang 2 → 57.000 (2 barang, "Semua" setengah terpilih); batalkan semua → Rp 0 dan Checkout nonaktif; pilih semua → 76.000; hanya barang 3 → 12.000; tombol Checkout memunculkan pemberitahuan; foto tampil di kartu dan ikon pengganti untuk barang tanpa foto; `npm run typecheck`. NOT VERIFIED: `npm run build` untuk perubahan ini, tombol kembali dengan/tanpa riwayat, foto asli dari Storage (kedua produk sedang tanpa foto), keranjang kosong, dan perangkat sentuh sungguhan. Indikator dev Next.js menutupi label "Semua" hanya di mode development.

## Ring fokus input tidak terpotong di drawer

- Bug: ring fokus dan bayangan kolom nama terpotong di sisi atas karena isi drawer (`overflow-y-auto`) tidak punya padding atas, sehingga apa pun yang meluber dari kolom ikut terpotong. Sekarang area isi `ProductDrawer` memakai `pt-2` (8 px) dan header `pb-0`, jadi jarak judul ke isi tetap sama tetapi ring 3 px dan bayangan punya ruang.
- PASS (browser pane, 375 px): jarak kolom ke tepi atas area isi 8 px (sebelumnya 0 px); kolom yang fokus diperiksa lewat zoom dan tidak terpotong; typecheck. NOT VERIFIED: tampilan di iPhone/Safari sungguhan, dan drawer Font dan Warna (memakai area isi yang sama, jaraknya berubah 0 px).

## Checkout: alamat, titik rumah, dan ongkir

- Halaman `/checkout` (tombol Checkout di keranjang menyimpan id barang terpilih di `sessionStorage` lalu membukanya). Isi: alamat pengiriman (nama, WhatsApp, kecamatan/kota lewat pencarian dengan jeda ketik, alamat lengkap), setelah disimpan muncul ringkasan alamat, tombol "Tandai titik rumah" (drawer dengan peta Leaflet + OpenStreetMap: ketuk atau seret penanda, "Lokasi saya" lewat geolocation) dan "Pilih ekspedisi" (kurir, layanan, deskripsi, perkiraan hari, harga, tanda Termurah/Tercepat, "Lihat semua (n)"), lalu pesananmu, ringkasan (subtotal, ongkir, total), dan bilah bawah mengambang dengan total dan tombol "Buat pesanan".
- Alamat disimpan di perangkat (`localStorage` `lunika-address-v1`), belum terikat ke akun. Titik rumah dihapus bila lokasi tujuan diganti. Browser tidak memanggil API Lunika langsung: `pages/api/shipping/*` meneruskan ke API (URL API tetap hanya diketahui server; galat API diteruskan apa adanya).
- "Buat pesanan" BELUM membuat pesanan: hanya menampilkan pemberitahuan. Pembuatan pesanan (menyimpan alamat dan ongkir di database, pembayaran) adalah langkah berikutnya.
- PASS (browser pane, 375 px, API tiruan lokal): keranjang → checkout membawa barang terpilih; validasi form kosong dan alamat pendek; pencarian lokasi; simpan alamat → ongkir dimuat (Termurah terpilih, Tercepat selalu terlihat, Lihat semua 6 opsi); ganti ekspedisi mengubah ongkir dan total (Rp 64.000 + Rp 10.000 = Rp 74.000, footer sama); peta tampil dengan ubin OSM, ketuk menaruh penanda, menggeser peta tidak menutup drawer, simpan titik tersimpan; skenario galat provider (pesan + Coba lagi, Buat pesanan nonaktif), tidak ada ekspedisi, pulih; muat ulang mempertahankan alamat dan memuat ongkir lagi; tanpa barang terpilih tampil keadaan kosong; typecheck dan build.
- NOT VERIFIED: terhadap API RajaOngkir sungguhan (belum ada kunci di `api/.env` dan asal pengiriman belum diisi; format `courier` berisi beberapa kurir dipisah titik dua belum terbukti di dokumentasi), "Lokasi saya" (geolocation), perangkat sentuh sungguhan, nama layanan kurir sebenarnya (Lion Parcel dan lainnya), alamat panjang dan banyak barang, dan tampilan desktop.

- Pembaruan setelah uji dengan data RajaOngkir asli: pencarian lokasi mulai 4 huruf dengan jeda ketik 700 ms (hemat kuota hit); nama kurir dipersingkat (`courierLabel`: "Jalur Nugraha Ekakurir (JNE)" → "JNE") dan layanan dirapikan (`serviceLabel`: REGPACK → "Reg Pack", REG → "Reguler"); perkiraan "0 day" tampil "Tiba hari ini"; opsi tanpa perkiraan hari (J&T EZ) hanya menampilkan deskripsi. PASS: pemeriksaan fungsi `utils/shipping.ts` dengan data contoh asli. NOT VERIFIED di browser setelah perubahan ini dan dengan data asli lewat `/checkout`.

- Kolom lokasi yang sudah dipilih dirapikan: dua baris ("Klender, Duren Sawit" tebal, "Jakarta Timur, DKI Jakarta · 13470" abu-abu) dengan tinggi, border, dan bayangan sejajar kolom lain, bukan satu baris huruf kapital panjang; nama wilayah dari provider diubah ke huruf judul dengan singkatan (DKI, DI, NTB, NTT) tetap kapital; hasil pencarian dan ringkasan alamat memakai format yang sama (`formatDestination`, `destinationLine` di `utils/shipping.ts`). PASS (browser pane, 375 px, API tiruan) dan pemeriksaan fungsi untuk 5 contoh wilayah. NOT VERIFIED: data lama di perangkat tanpa rincian wilayah (memakai label) di browser.

## Home dan katalog langsung menampilkan produk (2026-12-06)

- Atas permintaan pemilik karena produk masih sedikit: hapus pencarian di `/` dan `/produk`, serta judul/deskripsi katalog yang terlihat di `/produk`. H1 tetap tersedia untuk pembaca layar. Kategori dan kartu produk langsung tampil di bawah header.
- PASS: typecheck dan build dengan Node 24.22.2. Browser lokal `/produk` dan `/`: kategori serta kedua produk tampil, judul/deskripsi/pencarian tidak terlihat; tautan logo dari katalog membuka home. Screenshot diperiksa pada viewport browser sekitar 495 px.
- NOT VERIFIED: deploy dev/production, viewport lain, dan perangkat sentuh sungguhan. Tidak ada commit/push.

## Checkout: accordion per kurir dan ruang outline (2026-12-06)

- Layanan dikelompokkan berdasarkan kode kurir dengan nama kurir sebagai judul accordion shadcn/ui. Satu kurir terbuka pada satu waktu; kurir terpilih terbuka saat daftar dimuat. Header menampilkan layanan/harga terpilih, atau jumlah layanan dan harga terendah. Penanda Termurah/Tercepat tetap dihitung dari seluruh tarif.
- Perbaikan dari screenshot pemilik: tambahkan padding atas 4 px pada isi accordion agar ring pilihan 2 px dan ring fokus 3 px tidak terpotong oleh overflow panel.
- PASS: typecheck dan build Node 24.22.2. Screenshot pemilik memperlihatkan kelompok AnterAja dengan tiga layanan dan header SiCepat. NOT VERIFIED: browser oleh agen untuk interaksi accordion, perubahan total saat memilih layanan, dan outline setelah perbaikan.

## Padding mobile 16 px (2026-12-06)

- Padding horizontal header dan konten mobile dikurangi dari 22 menjadi 16 px. Margin negatif kategori dan area produk disesuaikan menjadi -16 px. Mulai lebar 580 px tetap 32 px.
- PASS: typecheck, build, git diff --check. Browser home pada viewport 375 px: computed padding header/konten 16 px, document scrollWidth 375 px (tanpa overflow horizontal), kategori dan dua kartu tampil rapi. Viewport 1280 px: padding tetap 32 px. Override viewport dikembalikan setelah cek.
- NOT VERIFIED: halaman checkout dan preview 3D setelah perubahan padding, perangkat sentuh sungguhan.

## Tombol alamat checkout solid (2026-12-06)

- Atas permintaan pemilik, tombol Tandai/Ubah titik rumah dan Ubah alamat memakai varian default solid terakota menggantikan outline. Ukuran dan aksi tetap sama.
- NOT VERIFIED: tampilan kedua tombol di browser oleh agen setelah perubahan ini.
- PASS: typecheck dan build dengan Node 24.22.2, serta git diff --check.

## Pencarian tempat dan posisi awal peta checkout (2026-12-06)

- Drawer Titik rumah memiliki pencarian manual (minimal 4 karakter), hasil berlabel, loading, error, dan hasil kosong. Pilihan hasil memindahkan pin; pembeli tetap dapat menggeser/mengetuk peta sebelum Simpan titik. Lokasi saya memakai tombol solid.
- Pin tersimpan menjadi prioritas saat dibuka. Tanpa pin, area kelurahan/kecamatan + kota dari alamat tersimpan dicari untuk mengarahkan peta (zoom 14); alamat jalan, nama, dan WhatsApp tidak dikirim otomatis. Posisi area bukan pin terkonfirmasi: Simpan titik tetap nonaktif sampai pembeli memilih titik. Jika pencarian area gagal, peta dan geolocation tetap tersedia.
- Perantara POST `/api/maps/search` menggunakan Photon (OpenStreetMap), membatasi hasil ke Indonesia dan 5 tempat, timeout 8 detik, cache memori 1 jam/maksimal 200 hasil per proses, jeda permintaan upstream 1 detik per proses. Kata pencarian berada di body, bukan URL toko; kunci cache di-hash. `PHOTON_API_URL` opsional untuk mengganti endpoint. Cache/pembatasan bersifat per instance, bukan global lintas serverless. Layanan publik Photon tidak menjamin ketersediaan atau cakupan alamat; atribusi ditampilkan dan kegagalan tidak menghalangi pemilihan pin manual.
- PASS: parser dengan respons tiruan (koordinat terbalik, hanya Indonesia, koordinat tidak valid, duplikat, respons rusak/kosong); HTTP lokal 405/400, respons Photon asli untuk tempat publik Monumen Nasional Jakarta, dan pengambilan cache.
- PASS browser 375 px pada halaman verifikasi sementara yang memakai komponen PinPicker asli: area Gambir/Jakarta Pusat ditemukan otomatis tanpa mengaktifkan Simpan titik; pencarian Monumen Nasional menampilkan tiga hasil; pilih hasil menghasilkan koordinat -6.17540, 106.82717 dan mengaktifkan Simpan titik; simpan lalu buka ulang mempertahankan titik; input dua karakter menunjukkan galat. Halaman verifikasi dihapus dan viewport dikembalikan setelah cek.
- NOT VERIFIED: perangkat sentuh sungguhan, alamat rumah yang tidak tercatat OSM, kegagalan jaringan/timeout dalam browser, serta geolocation nyata. Uji penyimpanan di atas memakai state halaman verifikasi, bukan data pelanggan/localStorage checkout.
- PASS akhir: typecheck dan production build Node 24.22.2 setelah halaman verifikasi dihapus; rute `/api/maps/search` masuk build. Tidak ada commit/push/deploy.

## Thumbnail desain custom di keranjang (2026-12-06)

- Clicker dan Name Keychain mengambil thumbnail desain saat Tambah ke keranjang. Render terpisah 240×320 memakai kamera yang membingkai seluruh benda dari depan, tanpa ayunan/putaran/zoom pengguna; posisi viewer dikembalikan sesudah capture. Tidak memakai preserveDrawingBuffer atau mengunggah gambar ke Storage.
- Thumbnail WebP (fallback format bawaan browser bila WebP tidak didukung) tersimpan sebagai `previewImage` pada item keranjang lokal, terpisah dari foto produk. Mode Foto asli mengingat thumbnail sebelum viewer dilepas. Keranjang dan ringkasan checkout mendahulukan thumbnail; barang lama tetap memakai foto/placeholder. Bila capture gagal, foto produk tetap tersedia; bila kuota penyimpanan menolak thumbnail, penambahan dicoba sekali tanpa thumbnail.
- PASS: typecheck Node 24.22.2. Pemeriksaan penyimpanan tiruan memastikan thumbnail tersimpan, fallback kuota tidak menduplikasi barang atau menghapus thumbnail lama, dan penyimpanan yang sepenuhnya gagal dilaporkan.
- PASS browser lokal: Name Keychain Lunika pink/putih dan Clicker LUNIKA keycap kuning/rumah hitam menghasilkan gambar WebP 240×320, sekitar 4.3–5.2 ribu karakter data URL; thumbnail terlihat pada kartu keranjang, Name Keychain tetap ada setelah reload, dan Clicker dari mode Foto asli menghasilkan thumbnail sama dengan desain terakhir. Screenshot desktop dan 375 px diperiksa. Tiga barang uji dihapus lewat UI hingga keranjang kembali kosong; viewport dipulihkan.
- NOT VERIFIED: Safari/iPhone sungguhan, context loss GPU saat capture, semua font/panjang teks ekstrem, foto produk bawaan dan barang lama di browser, serta thumbnail pada halaman checkout di browser. Gambar bersifat ilustrasi desain; bukan data produksi atau bukti harga final.
- PASS akhir: typecheck dan production build Node 24.22.2 serta git diff --check. Belum commit/push/deploy untuk perubahan thumbnail.

## Pesanan, bukti bayar, Turnstile, CSP, snapshot desain (2026-12-06)

- Alur: checkout membuat pesanan (`/api/orders`), halaman `/pesanan/[nomor]` meminta unggah bukti transfer (dikompres, maks 3 MB, langsung ke Storage lewat URL bertanda tangan) sebelum status berubah ke Verifikasi Pembayaran; bukti yang terkirim tampil di halaman pesanan. Keranjang mengirim `previewImage` (snapshot 3D, kini JPEG 480×640 dengan latar krem solid, sekitar 14 KB) bersama pesanan; halaman pesanan menampilkannya dengan bulatan warna pilihan.
- Turnstile: widget interaction-only hanya di `/checkout`, token lewat header `X-Turnstile-Token`, tombol menunggu token. PASS browser lokal dan `dev-store`: token didapat, pesanan terbuat, panggilan API tanpa token ditolak 403. NOT VERIFIED dengan kunci asli: token di dev panjangnya 21 karakter (ciri kunci uji Cloudflare).
- CSP dan HSTS (`next.config.ts`): PASS browser lokal (mode dev, dengan `unsafe-eval` dan ws): tanpa pelanggaran di console untuk checkout (Turnstile), pin peta (9 ubin OpenStreetMap), dan produk 3D. Header produksi (tanpa `unsafe-eval`, dengan HSTS) terbukti terkirim dari `dev-store` lewat `curl -I`, tetapi perilaku halaman dengan header itu di browser NOT VERIFIED.
- Pembatas pencarian peta per pengunjung: PASS lokal dengan permintaan serempak (satu klien 429, klien lain 200). Tombol "Hapus alamat tersimpan di perangkat ini": PASS browser (penyimpanan terhapus, form kosong tampil, toast).
- Header IP asli (`internals/api/client-headers.ts`) dan secret bersama: PASS terhadap API lokal (dua IP, dua kunci); NOT VERIFIED nilai secret sama di Vercel.
- PASS: typecheck, `next build` produksi di salinan terpisah (semua rute termasuk `/api/orders*` dan `/pesanan/[number]` terbangun). NOT VERIFIED: Safari/iPhone sungguhan (unggah bukti, snapshot JPEG), perangkat sentuh, dan email sungguhan dari sisi pembeli di berbagai klien.

## Pembaruan konteks — 2026-12-06

Bagian di atas adalah log historis. Kunci Turnstile asli sudah terpasang di dev dan diuji pemilik (tanpa VPN otomatis, dengan VPN kotak centang); kesamaan PROXY_SHARED_SECRET api/store sudah dikonfirmasi. Snapshot terkini JPEG 480×640 berlatar krem; alur thumbnail dan pesanan sudah di-commit/push. Safari/iPhone sungguhan dan pemeriksaan browser dengan CSP produksi tetap perlu diuji. Debug berikutnya selalu menggunakan Chrome sesuai permintaan pemilik.

## Logo transparan — 2026-12-06

- Atas permintaan pemilik, ganti isi PNG logo icon, vertical, horizontal dan horizontal-header pada URL /brand/ yang sama di store dan dashboard; tidak mengganti env. Versi transparan dibuat lewat imagegen dari logo asli dan diperiksa visual; PNG RGBA. Header baru 2170×725, atribut ukuran intrinsik disesuaikan.
- PASS Chrome lokal: logo login memuat di URL lama dan menyatu dengan latar tanpa kotak krem. Belum deploy; URL live memakai file baru setelah deployment repo terkait.

## Sinkronisasi handoff setelah push — 2026-12-06

Perubahan sesi ini sudah didorong ke development: API e89dc25, dashboard cac45a1, store 1c33718. Keterangan “belum commit/push” pada log sebelumnya adalah riwayat saat pengujian. Pemeriksaan sebelum push: typecheck/build ketiga repo dan 126 tes API lulus. Deployment dev terpicu, tetapi kesiapan deployment terakhir belum diperiksa. Dokumen keamanan gabungan ada di [SECURITY.md](../../SECURITY.md); checklist belum semuanya selesai. Pembaruan dokumen ini belum commit/push.

## Coming Soon melalui MAINTENANCE_MODE — 2026-12-06

- Env server-only MAINTENANCE_MODE (contoh false di .env.example). Nilai true, tanpa membedakan kapital dan dengan trim spasi, mengganti beranda / menjadi Coming Soon dengan logo dan copy singkat. false/kosong menampilkan katalog biasa. SSR membaca env sebelum memanggil layanan katalog, response private/no-store. Mode ini hanya beranda, bukan pembatasan akses route lain atau endpoint checkout.
- Saat aktif, beranda memakai layout Coming Soon tanpa header keranjang. Env boleh berbeda untuk Preview/Production; perubahan env Vercel perlu deployment baru. Tidak mengubah env remote maupun env lokal pengguna.
- PASS: typecheck dan production build. PASS Chrome hasil production build: true di localhost:3003 dengan API_URL sengaja tidak tersedia tetap menampilkan Coming Soon; false di localhost:3004 menampilkan katalog dari data dev. Desktop dan viewport 390×844 diperiksa, logo termuat dan tidak ada overflow mobile; console error/warn kosong. Viewport dipulihkan, server uji dihentikan.
- Tidak membuat data uji atau mengubah pesanan. Belum commit/push/deploy.

## Domain store baru — 2026-12-06

- Vercel store: dev.lunikastudio.com terhubung ke Preview branch development; lunikastudio.com terhubung ke Production tanpa redirect ke www. Kedua domain berstatus Valid Configuration dan HTTPS publik 200.
- Hostinger DNS: CNAME dev ke ccc6cbe5f0c2cb0c.vercel-dns-017.com (TTL 300), A @ diubah dari 2.57.91.91 ke 216.198.79.1 (TTL 300), sesuai target project Vercel. MX, SPF, DKIM, DMARC dan record lain dipertahankan.
- API env Vercel: STORE_URL Preview=https://dev.lunikastudio.com, Production=https://lunikastudio.com. API Preview e89dc25 di-redeploy dengan env terbaru, deployment EwuJAtHgH2AQ43SC9Tdakqg4NF7d Ready dan memakai alias dev-api. Env Production tersimpan untuk deployment berikutnya; tidak merilis aplikasi terbaru ke Production.
- PASS Chrome: domain dev baru menampilkan katalog. Apex menampilkan deployment produksi lama (masih bertuliskan Lulika, katalog error), sehingga HTTPS 200 tidak berarti siap go-live. Domain store.lunikastudio.com tidak ditemukan pada daftar domain project. Domain dev-store lama masih alias untuk mempertahankan tautan/cookie pesanan lama selama transisi; belum dilepas.
- Default STORE_URL pada source API, contoh env dan tes email disesuaikan; typecheck/build dan 126 tes lulus. Perubahan source/docs lokal belum commit/push. MAINTENANCE_MODE juga masih lokal, belum dipasang ke deployment.

## Judul accordion progres pesanan

- Saat collapsed, pemicu menampilkan nomor/status aktif dan waktu; saat expanded, judul menjadi “Progres pesanan” sehingga status aktif tidak diulang di atas timeline. Accordion tetap bisa ditutup dan label aksesibel tetap menyebut status.
- PASS: npm run typecheck, npm run build (production webpack), git diff --check. Pemeriksaan kode: nilai accordion dikendalikan state dan berubah melalui onValueChange; daftar tahapan/history tidak diubah.
- Browser lokal belum diverifikasi ulang pada pemeriksaan ini karena Mac terkunci dan Chrome tidak tersedia. Tidak membuat atau mengubah pesanan untuk pengujian.

## 9 December 2026 — Approved logo replacement

- Replaced horizontal and horizontal-header PNGs with the owner-approved logo: bold studio beneath lunika, both lines aligned left. Removed the old vertical PNG. Updated intrinsic dimensions and brand documentation.
- Verified store/dashboard assets are byte-identical, PNG RGBA; existing icon and favicon bytes match Git HEAD unchanged. No active source references to the removed vertical asset remain. Email templates and API email logo configuration already point to the retained dashboard /brand/lunika-horizontal-header.png URL; the live image changes after deployment.
- Node 24.22.2: npm run typecheck and npm run build passed. git diff --check passed.
- Browser lokal http://localhost:3001/: logo header terlihat, transparan, dua baris rata kiri dan tidak terdistorsi. Katalog menampilkan error pengambilan data; alur katalog/checkout dan preview OG belum diuji end-to-end pada sesi ini.
- Local verification only; no deployment or customer emails sent.


## 9 December 2026 — engraved logo in store previews

- PASS: 8 housing GLBs and 4 original character GLBs contain real recessed logo geometry. Depth is 0.2 mm for clicker housings and 0.4 mm for character backs. Bare housings remain unchanged because the character carries the logo.
- PASS: GLTFLoader round-trip check for all 12 assets verifies original world bounds within 0.001 mm and finds the recessed floor at the expected depth. Character color layers retain their triangle counts, world bounds, and material colors. Run `node scripts/check-model-stamps.mjs` from the store checkout.
- PASS: procedural name preview cuts the logo from its back cap and adds recessed walls/floor, preserving the front and original overall dimensions. Placement stays inside an inset of the actual plate and can scale/rotate for short names. A subtle floor vertex tint multiplies the selected body color to show cavity depth in the preview lighting.
- PASS: 30 procedural cases (5 fonts × LUNIKA, I, O, ALUNA, B B, WIWIWIWIWI) retain bounds, contain finite coordinates and recessed floor geometry. Run `node --loader ./scripts/typescript-loader.mjs scripts/check-name-stamp.mjs`.
- PASS: `npm run typecheck` and `npm run build` after integration.
- Chrome localhost:3001 at the existing 390×844 device viewport rendered Name, Clicker, and Character pages with the new assets. Error-level browser log checks on Name and Clicker returned none. Name back was visually observed before the additional cavity tint.
- LIMITED: automated mouse drag/click commands timed out, and native Chrome input reported no available window. Final back-side inspection after the cavity tint, all character selections, and gesture regression are not claimed as completed. Existing THREE.Clock deprecation warning remains unrelated to this change.
- Original print .blend files remain separate from these web GLBs. No deployment, commit, or push was performed for this work.


## 9 December 2026 — Character trademark centered on housing

- User correction: place the Character Keychain trademark in the middle of the button housing, matching Clicker Keychain, and remove the mark from the animal back.
- Updated all 7 housing-nolug GLBs with a centered 20 mm logo recessed 0.2 mm. The 4 original character GLBs now have plain backs. Updated cache versions and applied the same cavity-floor tint to both housing families.
- PASS: 19 GLB checks. Each bare housing's engraved-floor bounding center agrees with the housing center in X/Z within 0.05 mm; characters contain no 0.4 mm engraved floor. Bounds and colored layers remain unchanged.
- PASS: typecheck and production build. Seven modified housing meshes also pass Blender's print QA profile.
- PASS Chrome localhost:3001: used native Chrome drag to rotate the full Character Keychain; observed the plain animal back and the engraved logo centered on the housing. Browser error-level log was empty. CDP drag still timed out, but native input completed the visual check.
