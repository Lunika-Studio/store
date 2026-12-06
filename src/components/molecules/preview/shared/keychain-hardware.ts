import * as THREE from 'three'

// Kait lobster kecil (panjang 13 mm, lebar 9,2 mm) dan ring lobster besar (diameter luar ±18 mm), mengikuti gantungan acuan.
export const CLAW_HALF_LENGTH = 6.5
export const CLAW_HALF_WIDTH = 4.6
export const RING_RADIUS = 8
/** Ring besar sedikit lebih rendah dari rantai di sumbu lubang telinga, seperti gantungan asli. */
export const RING_DROP = 0.3

// Kait lobster di bidang XY: lonjong yang lebih gemuk di ujung +x (sisi yang mengait ke telinga) dan mengecil ke arah mata kait.
const lobsterClaw = (halfLength: number, halfWidth: number, tube: number) => {
  const points: THREE.Vector3[] = []
  for (let index = 0; index < 40; index += 1) {
    const angle = (index / 40) * Math.PI * 2
    const cos = Math.cos(angle)
    points.push(new THREE.Vector3(halfLength * cos, halfWidth * Math.sin(angle) * (0.8 + 0.2 * cos), 0))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 96, tube, 12, true)
}

// Kurva lonjong berujung membulat di bidang XY untuk mata rantai.
const stadium = (length: number, width: number, tube: number) => {
  const points: THREE.Vector3[] = []
  for (let index = 0; index < 28; index += 1) {
    const angle = (index / 28) * Math.PI * 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    points.push(new THREE.Vector3(Math.sign(cos) * Math.abs(cos) ** 0.6 * (length / 2), Math.sign(sin) * Math.abs(sin) ** 0.6 * (width / 2), 0))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 72, tube, 10, true)
}

export interface HardwareParts {
  /** Kait, mata kait, dan mata rantai (ikut berayun). Rantai menjauh dari telinga ke arah -x; sumbu lubang telinga = y. */
  swinging: THREE.Group
  /** Ring besar dengan hati, tuas, dan mata (titik gantung, tidak ikut berayun). */
  fixed: THREE.Group
  /** Posisi x mata ring besar: titik pivot ayunan. */
  pivotX: number
}

export interface HardwareKit {
  /** Membuat bagian gantungan untuk telinga dengan pusat lubang di `lugX`; `y` = tinggi tengah telinga di sumbu lubang. */
  build: (lugX: number, y: number) => HardwareParts
  dispose: () => void
}

// Gantungan lobster yang dipakai semua produk gantungan kunci: geometri dibuat sekali, bagian dibuat ulang tiap model berganti.
export const createHardwareKit = (material: THREE.Material): HardwareKit => {
  const clawGeometry = lobsterClaw(CLAW_HALF_LENGTH, CLAW_HALF_WIDTH, 0.8)
  const eyeGeometry = new THREE.TorusGeometry(1.3, 0.5, 10, 28)
  const linkGeometry = stadium(6, 3.2, 0.45)
  const ringGeometry = new THREE.TorusGeometry(RING_RADIUS, 1.05, 16, 64)
  const heartGeometry = new THREE.SphereGeometry(1, 24, 16)
  const leverGeometry = new THREE.BoxGeometry(3.4, 1, 1.2)
  const triggerGeometry = new THREE.CapsuleGeometry(0.8, 3.6, 6, 12)

  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  const build = (lugX: number, y: number): HardwareParts => {
    const swinging = new THREE.Group()
    const fixed = new THREE.Group()

    // Ujung gemuk kait berada di dalam lubang dan melingkari dinding telinga di sisi luar lubang (bidang XY, searah lubang).
    const clawX = lugX + 1.2 - CLAW_HALF_LENGTH
    add(swinging, clawGeometry, clawX, y, 0)
    const clawLever = add(swinging, leverGeometry, clawX + 1, y + CLAW_HALF_WIDTH * 0.85, 0)
    clawLever.rotation.z = -0.25
    const clawEyeX = clawX - CLAW_HALF_LENGTH - 1.1
    const clawEye = add(swinging, eyeGeometry, clawEyeX, y, 0)
    clawEye.rotation.x = Math.PI / 2

    // Mata rantai pertama tegak lurus mata kait, berikutnya bergantian.
    let rightEnd = clawEyeX + 0.6
    let leftEnd = rightEnd
    for (let index = 0; index < 3; index += 1) {
      const centerX = rightEnd - 3
      const link = add(swinging, linkGeometry, centerX, y, 0)
      if (index % 2 === 1) link.rotation.x = Math.PI / 2
      leftEnd = centerX - 3
      rightEnd = leftEnd + 1.5
    }

    // Mata ring besar mengait mata rantai terakhir, lalu pangkal hati dan lingkaran besar.
    const y2 = y - RING_DROP
    const ringEyeX = leftEnd + 0.6
    const ringEye = add(fixed, eyeGeometry, ringEyeX, y2, 0)
    ringEye.rotation.x = Math.PI / 2
    const baseX = ringEyeX - 3.2
    const heart = add(fixed, heartGeometry, baseX + 1.1, y2, 0)
    heart.scale.set(2.2, 1.35, 2.9)
    const ring = add(fixed, ringGeometry, baseX - RING_RADIUS, y2, 0)
    ring.rotation.x = Math.PI / 2
    // Tuas pembuka menonjol ke samping dekat pangkal, seperti ring lobster asli.
    const trigger = add(fixed, triggerGeometry, baseX - 1.6, y2, 5.4)
    trigger.rotation.x = Math.PI / 2
    trigger.rotation.z = 0.9
    return { swinging, fixed, pivotX: ringEyeX }
  }

  const dispose = () => {
    for (const geometry of [clawGeometry, eyeGeometry, linkGeometry, ringGeometry, heartGeometry, leverGeometry, triggerGeometry]) geometry.dispose()
  }

  return { build, dispose }
}
