import fs from 'node:fs'
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import * as THREE from 'three'
import opentype from 'opentype.js'
const { parse } = opentype
import { createNamePlate } from '../src/components/molecules/preview/name-keychain/utils/name-plate.ts'
import { engraveNameBase } from '../src/components/molecules/preview/name-keychain/utils/stamped-base.ts'
const checks = []
for (const font of [
  'fredoka-700',
  'pacifico-400',
  'lobster-400',
  'anton-400',
  'bangers-400',
]) {
  const buffer = fs.readFileSync(
    new URL('../public/fonts/' + font + '.woff', import.meta.url),
  )
  const parsed = parse(
    buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    ),
  )
  for (const text of ['LUNIKA', 'I', 'O', 'ALUNA', 'B B', 'WIWIWIWIWI']) {
    const plate = createNamePlate(parsed, text)
    const base = new THREE.ExtrudeGeometry(plate.baseShapes, {
      depth: 2.2,
      bevelEnabled: true,
      bevelThickness: 0.4,
      bevelSize: 0.4,
      bevelSegments: 3,
      curveSegments: 8,
    })
    base.translate(0, 0, 0.4)
    base.computeBoundingBox()
    const box = base.boundingBox.clone()
    const start = performance.now()
    const stamped = engraveNameBase(base, plate)
    stamped.computeBoundingBox()
    assert(stamped !== base, font + ' ' + text + ' did not fit')
    assert(
      box.min.distanceTo(stamped.boundingBox.min) < 0.002 &&
        box.max.distanceTo(stamped.boundingBox.max) < 0.002,
    )
    const p = stamped.getAttribute('position')
    let floor = 0
    for (let i = 0; i < p.count; i++) {
      assert(Number.isFinite(p.getX(i)))
      if (Math.abs(p.getZ(i) - 0.4) < 1e-5) floor++
    }
    assert(floor > 0)
    checks.push({
      font,
      text,
      ms: Math.round(performance.now() - start),
      triangles: p.count / 3,
    })
    stamped.dispose()
  }
}
console.log(JSON.stringify(checks))
console.log('PASS', checks.length)
