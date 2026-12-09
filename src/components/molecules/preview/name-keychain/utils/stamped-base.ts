import ClipperLib from 'clipper-lib'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import logo from '../../shared/lunika-stamp.json'
import type { NamePlate } from './name-plate'

const SCALE = 1000
const DEPTH = 0.4
type Path = ClipperLib.IntPoint[]

const pathsFromShapes = (shapes: THREE.Shape[]): Path[] =>
  shapes.flatMap((shape) => {
    const points = shape.extractPoints(8)
    return [points.shape, ...points.holes].map((contour) =>
      contour.map((p) => ({
        X: Math.round(p.x * SCALE),
        Y: Math.round(p.y * SCALE),
      })),
    )
  })

const subtract = (subject: Path[], clip: Path[]) => {
  const operation = new ClipperLib.Clipper()
  operation.AddPaths(subject, ClipperLib.PolyType.ptSubject, true)
  operation.AddPaths(clip, ClipperLib.PolyType.ptClip, true)
  const tree = new ClipperLib.PolyTree()
  operation.Execute(
    ClipperLib.ClipType.ctDifference,
    tree,
    ClipperLib.PolyFillType.pftNonZero,
    ClipperLib.PolyFillType.pftNonZero,
  )
  return tree
}

const shapesFromTree = (tree: ClipperLib.PolyTree) => {
  const shapes: THREE.Shape[] = []
  const points = (path: Path) =>
    path.map((p) => new THREE.Vector2(p.X / SCALE, p.Y / SCALE))
  const visit = (node: ClipperLib.PolyNode) => {
    const shape = new THREE.Shape(points(node.Contour()))
    for (const hole of node.Childs()) {
      shape.holes.push(new THREE.Path(points(hole.Contour())))
      for (const island of hole.Childs()) visit(island)
    }
    shapes.push(shape)
  }
  for (const node of tree.Childs()) visit(node)
  return shapes
}

const fitStamp = (plate: NamePlate, base: Path[]): Path[] | null => {
  const offset = new ClipperLib.ClipperOffset()
  offset.AddPaths(
    base,
    ClipperLib.JoinType.jtRound,
    ClipperLib.EndType.etClosedPolygon,
  )
  const safe: Path[] = []
  offset.Execute(safe, -0.6 * SCALE)
  if (safe.length === 0) return null
  const bounds = new THREE.Box2().setFromPoints(
    plate.letterShapes.flatMap((shape) => shape.getPoints(8)),
  )
  const center = bounds.getCenter(new THREE.Vector2())
  const shifts = [0, -1, 1, -2, 2, -4, 4, -6, 6]
  const placements = shifts
    .flatMap((x) => shifts.slice(0, 7).map((y) => ({ x, y })))
    .sort((a, b) => a.x ** 2 + a.y ** 2 - b.x ** 2 - b.y ** 2)
  for (const width of [24, 22, 20, 18, 16, 14, 12, 10, 8, 6]) {
    const scale = width / logo.width
    const height = logo.height * scale
    for (const rotate of [false, true]) {
      const halfX = (rotate ? height : width) / 2
      const halfY = (rotate ? width : height) / 2
      for (const shift of placements) {
        const cx = center.x + shift.x
        const cy = center.y + shift.y
        const rectangle = [
          [-halfX, -halfY],
          [halfX, -halfY],
          [halfX, halfY],
          [-halfX, halfY],
        ].map(([x, y]) => ({
          X: Math.round((cx + x) * SCALE),
          Y: Math.round((cy + y) * SCALE),
        }))
        if (
          ClipperLib.Clipper.ClosedPathsFromPolyTree(
            subtract([rectangle], safe),
          ).length > 0
        )
          continue
        return logo.loops.map((loop) =>
          loop.map(([x, y]) => {
            // Mirror the cutter in X so the mark reads normally from the back (-Z).
            const px = width / 2 - x * scale
            const py = y * scale - height / 2
            return {
              X: Math.round((cx + (rotate ? -py : px)) * SCALE),
              Y: Math.round((cy + (rotate ? px : py)) * SCALE),
            }
          }),
        )
      }
    }
  }
  return null
}

const triangles = (
  source: THREE.BufferGeometry,
  keep: (z: number[], normalZ: number) => boolean,
  reverse = false,
) => {
  const geometry = source.index ? source.toNonIndexed() : source.clone()
  const position = geometry.getAttribute('position')
  const normal = geometry.getAttribute('normal')
  const uv = geometry.getAttribute('uv')
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  for (let i = 0; i < position.count; i += 3) {
    if (
      !keep(
        [position.getZ(i), position.getZ(i + 1), position.getZ(i + 2)],
        normal.getZ(i),
      )
    )
      continue
    for (const vertex of reverse ? [i, i + 2, i + 1] : [i, i + 1, i + 2]) {
      positions.push(
        position.getX(vertex),
        position.getY(vertex),
        position.getZ(vertex),
      )
      normals.push(
        normal.getX(vertex) * (reverse ? -1 : 1),
        normal.getY(vertex) * (reverse ? -1 : 1),
        normal.getZ(vertex) * (reverse ? -1 : 1),
      )
      uvs.push(uv.getX(vertex), uv.getY(vertex))
    }
  }
  geometry.dispose()
  const result = new THREE.BufferGeometry()
  result.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  result.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  result.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return result
}

export const engraveNameBase = (
  baseGeometry: THREE.BufferGeometry,
  plate: NamePlate,
): THREE.BufferGeometry => {
  const base = pathsFromShapes(plate.baseShapes)
  baseGeometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(
      new Float32Array(baseGeometry.getAttribute('position').count * 3).fill(1),
      3,
    ),
  )
  const stamp = fitStamp(plate, base)
  if (!stamp) return baseGeometry
  const stampTree = subtract(stamp, [])
  const stampShapes = shapesFromTree(stampTree)
  const backCap = new THREE.ShapeGeometry(shapesFromTree(subtract(base, stamp)))
  const floor = new THREE.ShapeGeometry(stampShapes)
  floor.translate(0, 0, DEPTH)
  const walls = new THREE.ExtrudeGeometry(stampShapes, {
    depth: DEPTH,
    bevelEnabled: false,
    steps: 1,
  })
  const parts = [
    triangles(
      baseGeometry,
      (z) => !z.every((value) => Math.abs(value) < 0.00001),
    ),
    triangles(backCap, () => true, true),
    triangles(floor, () => true, true),
    triangles(walls, (_, normalZ) => Math.abs(normalZ) < 0.5, true),
  ]
  const result = mergeGeometries(parts)
  for (const geometry of [...parts, backCap, floor, walls]) geometry.dispose()
  if (!result) return baseGeometry
  const position = result.getAttribute('position')
  const normal = result.getAttribute('normal')
  const colors = new Float32Array(position.count * 3).fill(1)
  for (let i = 0; i < position.count; i += 1) {
    if (Math.abs(position.getZ(i) - DEPTH) < 0.00001 && normal.getZ(i) < -0.99)
      colors.fill(0.65, i * 3, i * 3 + 3)
  }
  result.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  baseGeometry.dispose()
  return result
}
