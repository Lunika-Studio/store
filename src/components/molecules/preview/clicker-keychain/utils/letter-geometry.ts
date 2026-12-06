import * as THREE from 'three'
import type { Font } from 'opentype.js'

const FONT_SIZE = 100

interface LetterOptions {
  /** Tinggi huruf kapital di scene, mm. */
  height: number
  /** Lebar maksimum satu huruf, mm. */
  maxWidth: number
  /** Tebal huruf timbul, mm. */
  depth: number
  bevel: number
}

const capHeight = (font: Font) => {
  const box = font.getPath('H', 0, 0, FONT_SIZE).getBoundingBox()
  return box.y2 - box.y1
}

const toShapes = (font: Font, char: string) => {
  const shapePath = new THREE.ShapePath()
  for (const command of font.getPath(char, 0, 0, FONT_SIZE).commands) {
    if (command.type === 'M') shapePath.moveTo(command.x!, -command.y!)
    if (command.type === 'L') shapePath.lineTo(command.x!, -command.y!)
    if (command.type === 'Q') shapePath.quadraticCurveTo(command.x1!, -command.y1!, command.x!, -command.y!)
    if (command.type === 'C') shapePath.bezierCurveTo(command.x1!, -command.y1!, command.x2!, -command.y2!, command.x!, -command.y!)
  }
  return shapePath.toShapes()
}

// Huruf timbul berbaring menghadap atas: alasnya di y = 0, titik tengahnya di x = 0 dan z = 0.
export const createLetterGeometry = (font: Font, char: string, options: LetterOptions) => {
  const scale = options.height / capHeight(font)
  const geometry = new THREE.ExtrudeGeometry(toShapes(font, char), {
    depth: Math.max(options.depth - options.bevel * 2, 0.05) / scale,
    bevelEnabled: true,
    bevelThickness: options.bevel / scale,
    bevelSize: options.bevel / scale,
    bevelSegments: 3,
    curveSegments: 10,
  })
  geometry.scale(scale, scale, scale)
  geometry.rotateX(-Math.PI / 2)
  geometry.computeBoundingBox()
  const width = geometry.boundingBox!.max.x - geometry.boundingBox!.min.x
  const fit = Math.min(1, options.maxWidth / width)
  if (fit < 1) geometry.scale(fit, 1, fit)
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!
  geometry.translate(-(box.max.x + box.min.x) / 2, -box.min.y, -(box.max.z + box.min.z) / 2)
  geometry.computeVertexNormals()
  return geometry
}
