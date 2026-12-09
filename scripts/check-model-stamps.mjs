import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
const loader = new GLTFLoader()
const parse = (data) =>
  loader.parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    '',
  )
const checks = []
const root = new URL('../', import.meta.url)
for (const file of [
  ...Array.from({ length: 8 }, (_, i) => `clicker/housing-${i + 1}.glb`),
  ...Array.from({ length: 7 }, (_, i) => `clicker/housing-nolug-${i + 1}.glb`),
  ...['beruang', 'kelinci', 'kodok', 'kucing'].map(
    (name) => `characters/${name}.glb`,
  ),
]) {
  const path = 'public/models/' + file
  const before = await parse(
    execFileSync('git', ['show', 'HEAD:' + path], {
      cwd: root,
      maxBuffer: 16 * 1024 * 1024,
    }),
  )
  const bytes = fs.readFileSync(new URL(path, root))
  const after = await parse(bytes)
  before.scene.updateMatrixWorld(true)
  after.scene.updateMatrixWorld(true)
  const a = new THREE.Box3().setFromObject(before.scene),
    b = new THREE.Box3().setFromObject(after.scene)
  assert(
    a.min.distanceTo(b.min) < 0.001 && a.max.distanceTo(b.max) < 0.001,
    file + ' bounds changed',
  )
  const meshes = []
  after.scene.traverse((n) => {
    if (n.isMesh) meshes.push(n)
  })
  const body = file.startsWith('characters')
    ? meshes.find((n) => n.name === 'blok')
    : meshes[0]
  const positions = body.geometry.getAttribute('position'),
    normals = body.geometry.getAttribute('normal')
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(body.matrixWorld)
  const point = new THREE.Vector3(),
    normal = new THREE.Vector3()
  const depth = file.startsWith('characters') ? 0.4 : 0.2
  let floor = 0
  const floorBounds = new THREE.Box3()
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i).applyMatrix4(body.matrixWorld)
    normal.fromBufferAttribute(normals, i).applyNormalMatrix(normalMatrix)
    assert(
      Number.isFinite(point.x) &&
        Number.isFinite(point.y) &&
        Number.isFinite(point.z),
    )
    if (Math.abs(point.y - depth) < 0.0001 && normal.y < -0.99) {
      floor++
      floorBounds.expandByPoint(point)
    }
  }
  if (file.startsWith('characters'))
    assert.equal(floor, 0, file + ' still has a character-head stamp')
  else assert(floor > 100, file + ' missing engraved floor')
  if (file.includes('housing-nolug-')) {
    const stampCenter = floorBounds.getCenter(new THREE.Vector3())
    const housingCenter = b.getCenter(new THREE.Vector3())
    assert(
      Math.abs(stampCenter.x - housingCenter.x) < 0.05 &&
        Math.abs(stampCenter.z - housingCenter.z) < 0.05,
      file + ' stamp is not centered',
    )
  }
  if (file.startsWith('characters'))
    before.scene.traverse((old) => {
      if (!old.isMesh || old.name === 'blok') return
      const current = after.scene.getObjectByName(old.name)
      assert(current?.isMesh, old.name + ' missing')
      assert.equal(
        current.geometry.index?.count ??
          current.geometry.getAttribute('position').count,
        old.geometry.index?.count ??
          old.geometry.getAttribute('position').count,
      )
      const oldBounds = new THREE.Box3().setFromObject(old)
      const newBounds = new THREE.Box3().setFromObject(current)
      assert(
        oldBounds.min.distanceTo(newBounds.min) < 0.001 &&
          oldBounds.max.distanceTo(newBounds.max) < 0.001,
        old.name + ' moved',
      )
      assert(
        ['r', 'g', 'b'].every(
          (channel) =>
            Math.abs(
              old.material.color[channel] - current.material.color[channel],
            ) < 0.0001,
        ),
        old.name + ' color changed',
      )
    })
  checks.push({ file, bytes: bytes.length, floorVertices: floor })
}
console.log(JSON.stringify(checks))
console.log('PASS', checks.length)
