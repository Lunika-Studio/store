import ClipperLib from 'clipper-lib'
import * as THREE from 'three'
import type { Font } from 'opentype.js'

// Semua ukuran dalam mm. Huruf timbul di atas dasar yang mengikuti kontur teks (offset), dengan telinga berlubang di sisi kiri.
export const FONT_SIZE = 16
export const MARGIN = 2.4
export const BASE_THICKNESS = 2.2
export const LETTER_RAISE = 1.4
export const LUG_RADIUS = 3.9
export const LUG_HOLE = 1.7
/** Jarak pusat lubang ke tepi kiri dasar. */
export const LUG_OFFSET = 2.3

const SCALE = 1000
const CURVE_STEPS = 10
const CIRCLE_STEPS = 48
type Path = ClipperLib.IntPoint[]

export interface NamePlate {
  /** Bentuk huruf (bidang XY, y ke atas), pusat lubang telinga di titik asal. */
  letterShapes: THREE.Shape[]
  /** Bentuk dasar: kontur teks yang diperlebar + telinga, sudah berlubang. */
  baseShapes: THREE.Shape[]
  /** Ukuran dasar (mm): panjang searah teks termasuk telinga, lebar (tinggi huruf + tepi). */
  size: { length: number; width: number }
}

const toIntPath = (points: [number, number][]): Path => points.map(([x, y]) => ({ X: Math.round(x * SCALE), Y: Math.round(y * SCALE) }))

const circle = (cx: number, cy: number, radius: number): Path =>
  toIntPath(Array.from({ length: CIRCLE_STEPS }, (_, index) => {
    const angle = (index / CIRCLE_STEPS) * Math.PI * 2
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as [number, number]
  }))

// Tata letak per huruf (lebar huruf + kerning), tanpa fitur substitusi font (ligatur, ccmp): font tertentu memakai jenis
// substitusi yang belum didukung opentype.js dan membuat `font.getPath` melempar error.
const layoutCommands = (font: Font, text: string) => {
  const scale = FONT_SIZE / font.unitsPerEm
  const commands: ReturnType<Font['getPath']>['commands'] = []
  let x = 0
  let previous: ReturnType<Font['charToGlyph']> | null = null
  for (const char of text) {
    const glyph = font.charToGlyph(char)
    if (previous) {
      try {
        x += font.getKerningValue(previous, glyph) * scale
      } catch {
        // Tabel kerning yang tidak bisa dibaca: lanjut tanpa kerning.
      }
    }
    commands.push(...glyph.getPath(x, 0, FONT_SIZE).commands)
    x += (glyph.advanceWidth ?? 0) * scale
    previous = glyph
  }
  return commands
}

// Kontur huruf dari font: kurva dipecah jadi garis lurus pendek (sumbu y dibalik agar ke atas).
const glyphContours = (font: Font, text: string): Path[] => {
  const contours: [number, number][][] = []
  let current: [number, number][] = []
  let last: [number, number] = [0, 0]
  const flush = () => {
    if (current.length > 2) contours.push(current)
    current = []
  }
  for (const command of layoutCommands(font, text)) {
    if (command.type === 'M') {
      flush()
      last = [command.x!, -command.y!]
      current = [last]
    } else if (command.type === 'L') {
      last = [command.x!, -command.y!]
      current.push(last)
    } else if (command.type === 'Q' || command.type === 'C') {
      const [x0, y0] = last
      const end: [number, number] = [command.x!, -command.y!]
      for (let step = 1; step <= CURVE_STEPS; step += 1) {
        const t = step / CURVE_STEPS
        const u = 1 - t
        if (command.type === 'Q') {
          const [x1, y1] = [command.x1!, -command.y1!]
          current.push([u * u * x0 + 2 * u * t * x1 + t * t * end[0], u * u * y0 + 2 * u * t * y1 + t * t * end[1]])
        } else {
          const [x1, y1, x2, y2] = [command.x1!, -command.y1!, command.x2!, -command.y2!]
          current.push([u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * end[0], u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * end[1]])
        }
      }
      last = end
    } else if (command.type === 'Z') {
      flush()
    }
  }
  flush()
  return contours.map(toIntPath)
}

const union = (subject: Path[], clip: Path[] = []) => {
  const clipper = new ClipperLib.Clipper()
  clipper.AddPaths(subject, ClipperLib.PolyType.ptSubject, true)
  if (clip.length > 0) clipper.AddPaths(clip, ClipperLib.PolyType.ptClip, true)
  const tree = new ClipperLib.PolyTree()
  clipper.Execute(ClipperLib.ClipType.ctUnion, tree, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero)
  return tree
}

const difference = (subject: Path[], hole: Path[]) => {
  const clipper = new ClipperLib.Clipper()
  clipper.AddPaths(subject, ClipperLib.PolyType.ptSubject, true)
  clipper.AddPaths(hole, ClipperLib.PolyType.ptClip, true)
  const tree = new ClipperLib.PolyTree()
  clipper.Execute(ClipperLib.ClipType.ctDifference, tree, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero)
  return tree
}

const point = (p: ClipperLib.IntPoint, dx: number, dy: number) => new THREE.Vector2(p.X / SCALE - dx, p.Y / SCALE - dy)

// Pohon poligon -> Shape THREE: kontur luar jadi Shape, kontur dalam jadi lubang, pulau di dalam lubang jadi Shape baru.
const treeToShapes = (tree: ClipperLib.PolyTree, dx: number, dy: number) => {
  const shapes: THREE.Shape[] = []
  const visit = (node: ClipperLib.PolyNode) => {
    if (node.IsHole()) return
    const shape = new THREE.Shape(node.Contour().map(p => point(p, dx, dy)))
    for (const child of node.Childs()) {
      shape.holes.push(new THREE.Path(child.Contour().map(p => point(p, dx, dy))))
      for (const island of child.Childs()) visit(island)
    }
    shapes.push(shape)
  }
  for (const root of tree.Childs()) visit(root)
  return shapes
}

const bounds = (paths: Path[]) => {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const path of paths) {
    for (const p of path) {
      minX = Math.min(minX, p.X)
      maxX = Math.max(maxX, p.X)
      minY = Math.min(minY, p.Y)
      maxY = Math.max(maxY, p.Y)
    }
  }
  return { minX: minX / SCALE, maxX: maxX / SCALE, minY: minY / SCALE, maxY: maxY / SCALE }
}

/**
 * Membuat papan nama dari teks: bentuk huruf dan dasar yang mengikuti kontur teks. Pusat lubang telinga di titik asal,
 * teks memanjang ke +x. Mengembalikan null bila teks tidak punya kontur (kosong atau hanya spasi).
 */
export const createNamePlate = (font: Font, text: string): NamePlate | null => {
  const glyphs = glyphContours(font, text.trim())
  if (glyphs.length === 0) return null
  const letters = union(glyphs)
  const letterPaths = ClipperLib.Clipper.ClosedPathsFromPolyTree(letters)
  const box = bounds(letterPaths)

  // Batang tipis di tengah tinggi huruf menjamin dasar tetap satu bagian walau ada spasi atau huruf yang berjauhan.
  const midY = (box.minY + box.maxY) / 2
  const half = Math.min(FONT_SIZE * 0.15, (box.maxY - box.minY) * 0.2)
  const bridge = toIntPath([[box.minX, midY - half], [box.maxX, midY - half], [box.maxX, midY + half], [box.minX, midY + half]])
  const joined = ClipperLib.Clipper.ClosedPathsFromPolyTree(union(letterPaths, [bridge]))

  const offset = new ClipperLib.ClipperOffset(2, 0.02 * SCALE)
  offset.AddPaths(joined, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon)
  const grown: Path[] = []
  offset.Execute(grown, MARGIN * SCALE)
  const grownBox = bounds(grown)

  const lugX = grownBox.minX - LUG_OFFSET
  const lugY = midY
  const withLug = ClipperLib.Clipper.ClosedPathsFromPolyTree(union(grown, [circle(lugX, lugY, LUG_RADIUS)]))
  const plate = difference(withLug, [circle(lugX, lugY, LUG_HOLE)])
  const plateBox = bounds(withLug)

  return {
    letterShapes: treeToShapes(letters, lugX, lugY),
    baseShapes: treeToShapes(plate, lugX, lugY),
    size: { length: plateBox.maxX - plateBox.minX, width: plateBox.maxY - plateBox.minY },
  }
}
