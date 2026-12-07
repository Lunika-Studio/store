import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { NextApiRequest, NextApiResponse } from 'next'
import { ImageResponse } from 'next/og'
import { PREVIEW_MAPPINGS } from '@/components/molecules/preview/mapping'
import { formatClickerSize } from '@/components/molecules/preview/clicker-keychain/utils/dimensions'
import { clickerPrice } from '@/components/molecules/preview/clicker-keychain/utils/pricing'
import { getNameFont } from '@/components/molecules/preview/name-keychain/utils/fonts'
import { nameKeychainPrice } from '@/components/molecules/preview/name-keychain/utils/pricing'
import { pickDefaultFilament } from '@/components/molecules/preview/shared/filaments'
import { getFilaments } from '@/services/filament'
import { getProduct } from '@/services/product'
import { getSharedDesign } from '@/services/share'
import type { CharacterOption } from '@/components/molecules/preview/clicker-keychain/utils/characters'
import type { Filament } from '@/types/product'
import { formatCurrency } from '@/utils/number'
import { parseClickerDesign, parseNameDesign, type DesignQuery } from '@/utils/share-design'

const INK = '#36291f'
const MUTED = '#7a6a5b'
const WIDTH = 1200
const HEIGHT = 630
const cm = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const fontData = (file: string) => readFile(path.join(process.cwd(), 'public', 'fonts', file))

// Logo di pojok kanan atas; dibaca sekali lalu disimpan sebagai data URL.
let logoCache: string | undefined
const logoData = async () => {
  logoCache ??= `data:image/png;base64,${(await readFile(path.join(process.cwd(), 'public', 'brand', 'lunika-horizontal-header.png'))).toString('base64')}`
  return logoCache
}

interface Detail { label: string; value: string; color?: string }

const Frame = ({ title, size, price, details, photo, logo, children }: { title: string; size?: string; price: number; details: Detail[]; photo?: string; logo: string; children: React.ReactNode }) => (
  <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: WIDTH, height: HEIGHT, padding: 56, background: '#f1e5d5', fontFamily: 'Fredoka', color: INK }}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 56, lineHeight: 1.1 }}>{title}</div>
        {size && <div style={{ fontSize: 30, color: MUTED, marginTop: 4 }}>{size}</div>}
      </div>
      <img src={logo} width={240} height={80} style={{ width: 240, height: 80, objectFit: 'contain' }} />
    </div>
    {photo
      ? <img src={photo} width={720} height={540} style={{ position: 'absolute', left: 240, top: 55, width: 720, height: 540, objectFit: 'contain' }} />
      : <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>{children}</div>}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 24, color: MUTED }}>Harga</div>
        <div style={{ fontSize: 64, lineHeight: 1.1 }}>{formatCurrency(price)}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 26, color: INK }}>
        {details.map(detail => (
          <div key={detail.label} style={{ display: 'flex', alignItems: 'center', marginTop: 6 }}>
            <div style={{ color: MUTED, marginRight: 10 }}>{detail.label}</div>
            {detail.color && <div style={{ width: 26, height: 26, borderRadius: 13, background: detail.color, border: '2px solid #36291f33', marginRight: 10 }} />}
            <div>{detail.value}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
)

const Ring = () => (
  <div style={{ display: 'flex', width: 84, height: 84, borderRadius: 42, border: '12px solid #b9a894', marginRight: -14 }} />
)

const NamePlate = ({ text, family, body, ink }: { text: string; family: string; body: string; ink: string }) => (
  <div style={{ display: 'flex', alignItems: 'center' }}>
    <Ring />
    <div style={{ display: 'flex', padding: '10px 64px 22px 48px', whiteSpace: 'nowrap', borderRadius: 64, background: body, color: ink, fontFamily: family, fontSize: text.length <= 6 ? 140 : text.length <= 9 ? 112 : 92, lineHeight: 1.1 }}>{text}</div>
  </div>
)

const Clicker = ({ text, key_, housing, letter }: { text: string; key_: string; housing: string; letter: string }) => {
  const cap = Math.min(120, Math.floor(1000 / text.length) - 12)
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <Ring />
      <div style={{ display: 'flex', padding: 12, borderRadius: 28, background: housing }}>
        {[...text].map((char, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: cap, height: cap, margin: 6, borderRadius: cap * 0.22, background: key_, color: letter, fontSize: cap * 0.58, boxShadow: '0 6px 0 #00000026' }}>{char}</div>
        ))}
      </div>
    </div>
  )
}

// Tangkapan 3D dari pembagi tautan (bucket publik kita sendiri, alamatnya dari API, bukan dari permintaan). Gagal = gambar 2D.
const loadPhoto = async (url: string | null | undefined) => {
  if (!url) return undefined
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) })
    const type = response.headers.get('content-type') ?? ''
    if (!response.ok || !/^image\/(jpeg|png|webp)$/.test(type)) return undefined
    const bytes = Buffer.from(await response.arrayBuffer())
    return bytes.length <= 400_000 ? `data:${type};base64,${bytes.toString('base64')}` : undefined
  } catch {
    return undefined
  }
}

// Daftar karakter dibaca dari berkas yang sama dengan preview; kosong bila tidak ada.
const loadCharacters = async (): Promise<CharacterOption[]> => {
  try {
    const data: unknown = JSON.parse(await readFile(path.join(process.cwd(), 'public', 'models', 'characters', 'characters.json'), 'utf8'))
    return Array.isArray(data) ? data as CharacterOption[] : []
  } catch {
    return []
  }
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const slug = String(req.query.slug ?? '')
  const kind = PREVIEW_MAPPINGS.find(item => item.slug === slug)?.preview
  const [product, filaments] = await Promise.all([getProduct(slug), getFilaments()])
  if (!kind || !product.data || !filaments.data?.length) {
    res.status(404).end()
    return
  }
  // `s` = tautan pendek: desain dan tangkapan 3D diambil dari API; selain itu desain dibaca dari parameter di tautan.
  let query: DesignQuery = req.query
  let photo: string | undefined
  const sharedId = typeof req.query.s === 'string' ? req.query.s : ''
  if (sharedId) {
    const shared = (await getSharedDesign(sharedId)).data
    if (shared?.productSlug === slug) {
      query = shared.design
      photo = await loadPhoto(shared.imageUrl)
    }
  }
  const list: Filament[] = filaments.data
  const byId = (id: string | undefined, fallback: string) => list.find(item => item.id === (id ?? fallback)) ?? list[0]
  const name = product.data.name

  const logo = await logoData()
  let element: React.ReactElement
  const fonts = [{ name: 'Fredoka', data: await fontData('fredoka-700.woff'), weight: 700 as const }]
  if (kind === 'name-keychain') {
    const design = parseNameDesign(query, list)
    const text = design.text ?? 'Lunika'
    const font = getNameFont(design.fontKey ?? '')
    const body = byId(design.bodyId, pickDefaultFilament(list, 'Pink', 0))
    const ink = byId(design.fontColorId, pickDefaultFilament(list, 'Putih', 1))
    if (font.key !== 'fredoka') fonts.push({ name: font.family, data: await fontData(font.file.replace('/fonts/', '')), weight: 700 as const })
    const size = design.size ? `± ${cm.format(design.size.length / 10)} × ${cm.format(design.size.width / 10)} × ${cm.format(design.size.height / 10)} cm` : undefined
    element = <Frame title={name} logo={logo} photo={photo} size={size} price={nameKeychainPrice(product.data, text)} details={[
      { label: 'Teks', value: text },
      { label: 'Font', value: font.label },
      { label: 'Warna badan', value: body.name, color: body.colorHex },
      { label: 'Warna font', value: ink.name, color: ink.colorHex },
    ]}><NamePlate text={text} family={font.key === 'fredoka' ? 'Fredoka' : font.family} body={body.colorHex} ink={ink.colorHex} /></Frame>
  } else if (kind === 'character-keychain') {
    const design = parseClickerDesign(query, list)
    const text = design.text ?? 'LUNIKA'
    const characters = await loadCharacters()
    const character = characters.find(item => item.key === design.character) ?? characters[0] ?? null
    element = <Frame title={name} logo={logo} photo={photo} size={formatClickerSize(text.length, character)} price={clickerPrice(product.data, text.length)} details={[
      { label: 'Teks', value: text },
      ...(character ? [{ label: 'Karakter', value: character.label }] : []),
    ]}><Clicker text={text} key_={character?.colors.keycap ?? '#ffe3c2'} housing={character?.colors.house ?? '#ff6fa5'} letter={character?.colors.letter ?? '#ffffff'} /></Frame>
  } else {
    const design = parseClickerDesign(query, list)
    const text = design.text ?? 'LUNIKA'
    const keycap = byId(design.keyId, pickDefaultFilament(list, 'Pink', 0))
    const housing = byId(design.housingId, pickDefaultFilament(list, 'Pink', 0))
    const letter = byId(design.letterId, pickDefaultFilament(list, 'Putih', 1))
    element = <Frame title={name} logo={logo} photo={photo} size={formatClickerSize(text.length)} price={clickerPrice(product.data, text.length)} details={[
      { label: 'Teks', value: text },
      { label: 'Warna keycap', value: keycap.name, color: keycap.colorHex },
      { label: 'Warna rumah', value: housing.name, color: housing.colorHex },
      { label: 'Warna huruf', value: letter.name, color: letter.colorHex },
    ]}><Clicker text={text} key_={keycap.colorHex} housing={housing.colorHex} letter={letter.colorHex} /></Frame>
  }

  const image = new ImageResponse(element, { width: WIDTH, height: HEIGHT, fonts })
  res.setHeader('Content-Type', 'image/png')
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400')
  res.send(Buffer.from(await image.arrayBuffer()))
}

export default handler
