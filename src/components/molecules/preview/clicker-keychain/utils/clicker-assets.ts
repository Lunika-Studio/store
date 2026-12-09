import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Model 3D rumah dan keycap ada di public/models/clicker (dibuat di Blender, satuan mm):
// - keycap.glb: mesh "base" (alas keycap polos) dan satu mesh huruf per "A".."Z" (huruf timbul, tanpa alas).
// - housing-N.glb (N = 1..8; yang 8 sel disusun dari potongan rumah 7 sel): rumah dengan N sel dan telinga gantungan, tengah badan di titik asal, alas di y = 0.
// Angka tidak ada di file keycap; huruf angka dibuat dari font (lihat letter-geometry.ts).
const MODEL_PATH = '/models/clicker'
const CREASE_ANGLE = THREE.MathUtils.degToRad(35)

/** Jumlah sel terbanyak yang tersedia sebagai model rumah. */
export const MAX_HOUSING_CELLS = 8
/** Tinggi permukaan alas keycap dan puncak huruf timbul, dalam kerangka keycap (mm). */
export const KEYCAP_SURFACE_Y = 2
export const KEYCAP_LETTER_HEIGHT = 13

const loader = new GLTFLoader()

// Kerangka GLB: sumbu panjang di x dan telinga di -x. Viewer memanjangkan rumah di sumbu z dengan telinga di -z.
const loadGeometries = async (file: string) => {
  const gltf = await loader.loadAsync(`${MODEL_PATH}/${file}?v=stamp-20261209`)
  gltf.scene.updateMatrixWorld(true)
  const result = new Map<string, THREE.BufferGeometry>()
  gltf.scene.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return
    const source = (node.geometry as THREE.BufferGeometry).clone()
    source.applyMatrix4(node.matrixWorld)
    source.rotateY(-Math.PI / 2)
    // Berkas dari Blender datar-tanpa-smoothing; sudut tajam dipertahankan, permukaan lengkung dihaluskan.
    // Blender menambah akhiran ".001" bila nama sudah terpakai; abaikan agar nama selalu "base", "A", dst.
    result.set(node.name.replace(/\.\d+$/, ''), toCreasedNormals(source, CREASE_ANGLE))
    source.dispose()
  })
  return result
}

export interface KeycapSet {
  base: THREE.BufferGeometry
  letters: Map<string, THREE.BufferGeometry>
  dispose: () => void
}

export const loadKeycapSet = async (): Promise<KeycapSet> => {
  const meshes = await loadGeometries('keycap.glb')
  const base = meshes.get('base')
  if (!base) throw new Error('keycap base missing')
  meshes.delete('base')
  return { base, letters: meshes, dispose: () => { base.dispose(); for (const geometry of meshes.values()) geometry.dispose() } }
}

/** `bare`: rumah tanpa telinga gantungan (housing-nolug-N.glb), dipakai saat karakter menggantikan telinga. */
export const loadHousingGeometry = async (cells: number, bare = false) => {
  const [geometry] = [...(await loadGeometries(`housing-${bare ? 'nolug-' : ''}${cells}.glb`)).values()]
  if (!geometry) throw new Error('housing missing')
  const position = geometry.getAttribute('position')
  const normal = geometry.getAttribute('normal')
  const colors = new Float32Array(position.count * 3).fill(1)
  if (!bare) {
    for (let i = 0; i < position.count; i += 1) {
      if (Math.abs(position.getY(i) - 0.2) < 0.0001 && normal.getY(i) < -0.99) colors.fill(0.65, i * 3, i * 3 + 3)
    }
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

export interface CharacterModel {
  group: THREE.Group
  dispose: () => void
}

/** Model karakter (beberapa lapis berwarna, bahan dari berkas) dalam kerangka yang sama dengan rumah: ujung badan di z = 0, menjulur ke -z. */
export const loadCharacterModel = async (path: string): Promise<CharacterModel> => {
  const gltf = await loader.loadAsync(`${path}?v=stamp-20261209`)
  gltf.scene.updateMatrixWorld(true)
  gltf.scene.traverse(node => {
    if (!(node instanceof THREE.Mesh) || node.name !== 'blok') return
    const geometry = node.geometry as THREE.BufferGeometry
    const position = geometry.getAttribute('position')
    const normal = geometry.getAttribute('normal')
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(node.matrixWorld)
    const point = new THREE.Vector3()
    const direction = new THREE.Vector3()
    const colors = new Float32Array(position.count * 3).fill(1)
    for (let i = 0; i < position.count; i += 1) {
      point.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld)
      direction.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
      if (Math.abs(point.y - 0.4) < 0.0001 && direction.y < -0.99) colors.fill(0.65, i * 3, i * 3 + 3)
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  })
  const group = new THREE.Group()
  group.add(gltf.scene)
  group.rotation.y = -Math.PI / 2
  return {
    group,
    dispose: () => gltf.scene.traverse(node => {
      if (!(node instanceof THREE.Mesh)) return
      node.geometry.dispose()
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) material.dispose()
    }),
  }
}
