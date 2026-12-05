import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { parse, type Font } from 'opentype.js'
import { CELL, HEIGHT, LUG_EXTENT, PITCH } from './utils/dimensions'
import { createLetterGeometry } from './utils/letter-geometry'

export type ViewerStatus = 'loading' | 'ready' | 'error'

interface ClickerViewerProps {
  text: string
  keyColor: string
  housingColor: string
  letterColor: string
  onStatus: (status: ViewerStatus) => void
}

// Ukuran dalam mm; CELL, PITCH, HEIGHT dan LUG_EXTENT dibagi dengan info ukuran di halaman.
const POCKET = 21
const FLOOR_HEIGHT = 2
const HOUSING_HEIGHT = 15
const KEY_SIZE = 20.4
const KEY_HEIGHT = 11.5
const KEY_REST_Y = HEIGHT - 1 - KEY_HEIGHT
const KEY_TRAVEL = 3
const LETTER_DEPTH = 1.05
// Fisika ayunan: pegas sederhana (gravitasi) dengan redaman, sudut dalam radian.
const STIFFNESS = 18
const DAMPING = 1.4
const MAX_SWING = 0.55
const YAW_PER_PIXEL = 0.012
const YAW_FRICTION = 2.6
const DRAG_THRESHOLD = 8
// Telinga gantungan: tab tebal yang menyatu dengan rumah, berlubang vertikal tempat kait lobster masuk.
const LUG_RADIUS = 6.2
const LUG_HOLE = 2.2
const LUG_HEIGHT = 5
const LUG_BEVEL = 0.8
const LUG_OVERLAP = 1.5
// Tinggi kait, rantai, dan ring di sumbu berdiri (tengah telinga); ring besar sedikit lebih rendah.
const HARDWARE_Y = LUG_HEIGHT / 2
// Kait lobster kecil (panjang 13 mm, lebar 9,2 mm) dan ring lobster besar (diameter luar ±18 mm), mengikuti gantungan acuan.
const CLAW_HALF_LENGTH = 6.5
const CLAW_HALF_WIDTH = 4.6
const RING_RADIUS = 8
const RING_DROP = 0.3

interface Key { group: THREE.Group; offset: number; pressed: boolean }

const roundedRect = (width: number, depth: number, radius: number) => {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -depth / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + depth - radius)
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth)
  shape.lineTo(x + radius, y + depth)
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

// Balok rounded berbaring: alas di y = 0, tinggi total `height`, tepi atas dan bawah dibevel.
const roundedBlock = (size: number, height: number, radius: number, bevel: number) => {
  const geometry = new THREE.ExtrudeGeometry(roundedRect(size - bevel * 2, size - bevel * 2, Math.max(radius - bevel, 0.5)), {
    depth: Math.max(height - bevel * 2, 0.05), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 12,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, bevel, 0)
  return geometry
}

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

// Kurva lonjong berujung membulat di bidang XY untuk kait dan mata rantai.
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

// Telinga: stadium (pangkal melebur ke dinding rumah, ujung membulat) dengan lubang bulat, tepi dibevel supaya tidak tajam.
// Dibangun di bidang XZ, tinggi di sumbu y dari 0 sampai LUG_HEIGHT; pusat lubang di titik asal, pangkal di sisi +x (arah rumah).
const createLugGeometry = () => {
  const radius = LUG_RADIUS - LUG_BEVEL
  const base = LUG_EXTENT - LUG_RADIUS + LUG_OVERLAP
  const shape = new THREE.Shape()
  shape.moveTo(base, -radius)
  shape.lineTo(0, -radius)
  shape.absarc(0, 0, radius, -Math.PI / 2, (-3 * Math.PI) / 2, true)
  shape.lineTo(base, radius)
  shape.closePath()
  // Bevel menyempitkan lubang sebesar LUG_BEVEL, jadi lubang digambar lebih lebar.
  shape.holes.push(new THREE.Path().absarc(0, 0, LUG_HOLE + LUG_BEVEL, 0, Math.PI * 2, false))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: LUG_HEIGHT - LUG_BEVEL * 2, bevelEnabled: true, bevelThickness: LUG_BEVEL, bevelSize: LUG_BEVEL, bevelSegments: 4, curveSegments: 32,
  })
  geometry.translate(0, 0, LUG_BEVEL)
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

const ClickerViewer = ({ text, keyColor, housingColor, letterColor, onStatus }: ClickerViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef(text)
  const colorsRef = useRef({ keyColor, housingColor, letterColor })
  const applyTextRef = useRef<((value: string) => void) | null>(null)
  const applyColorsRef = useRef<(() => void) | null>(null)
  const statusRef = useRef(onStatus)

  useEffect(() => { statusRef.current = onStatus }, [onStatus])

  useEffect(() => {
    textRef.current = text
    applyTextRef.current?.(text)
  }, [text])

  useEffect(() => {
    colorsRef.current = { keyColor, housingColor, letterColor }
    applyColorsRef.current?.()
  }, [keyColor, housingColor, letterColor])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      statusRef.current('error')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.className = 'block h-full w-full touch-none'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = environment.texture
    scene.environmentIntensity = 0.6

    const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000)
    camera.position.set(0, 0, 200)

    const light = new THREE.DirectionalLight('#ffffff', 1.1)
    light.position.set(50, 90, 140)
    scene.add(light)

    const housingMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.housingColor, roughness: 0.5 })
    const keyMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.keyColor, roughness: 0.42 })
    const letterMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.letterColor, roughness: 0.34 })
    // Gantungan berlapis cat (enamel) dengan warna yang sama seperti rumah, jadi sedikit mengilap tapi tidak seperti logam polos.
    const hardwareMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.housingColor, metalness: 0.2, roughness: 0.32 })
    // Satu sel rumah = lantai + dinding berlubang; sel digandakan per tombol dan saling menempel.
    const ringShape = roundedRect(CELL, CELL, 6.5)
    ringShape.holes.push(new THREE.Path(roundedRect(POCKET, POCKET, 4.8).getPoints(10)))
    const floorGeometry = new THREE.ExtrudeGeometry(roundedRect(CELL, CELL, 6.5), { depth: FLOOR_HEIGHT, bevelEnabled: false, curveSegments: 12 })
    floorGeometry.rotateX(-Math.PI / 2)
    const wallGeometry = new THREE.ExtrudeGeometry(ringShape, { depth: HOUSING_HEIGHT - FLOOR_HEIGHT, bevelEnabled: false, curveSegments: 12 })
    wallGeometry.rotateX(-Math.PI / 2)
    wallGeometry.translate(0, FLOOR_HEIGHT, 0)
    const keyGeometry = roundedBlock(KEY_SIZE, KEY_HEIGHT, 6, 2.4)
    const lugGeometry = createLugGeometry()
    const clawGeometry = lobsterClaw(CLAW_HALF_LENGTH, CLAW_HALF_WIDTH, 0.8)
    const eyeGeometry = new THREE.TorusGeometry(1.3, 0.5, 10, 28)
    const linkGeometry = stadium(6, 3.2, 0.45)
    const ringGeometry = new THREE.TorusGeometry(RING_RADIUS, 1.05, 16, 64)
    const heartGeometry = new THREE.SphereGeometry(1, 24, 16)
    const leverGeometry = new THREE.BoxGeometry(3.4, 1, 1.2)
    const triggerGeometry = new THREE.CapsuleGeometry(0.8, 3.6, 6, 12)
    const letterCache = new Map<string, THREE.BufferGeometry>()

    // Pohon objek: tilt (ayunan, sumbu dunia) -> orient (berdiri menghadap kamera) -> spin (putar di sumbu panjang) -> model.
    // Cincin besar di ujung atas adalah titik gantung: ia tidak ikut berayun (hanya berputar di tempat bersama badan), benda lain berayun dari titik itu.
    const tilt = new THREE.Group()
    const orient = new THREE.Group()
    orient.rotation.x = Math.PI / 2
    const spin = new THREE.Group()
    const model = new THREE.Group()
    tilt.add(orient)
    orient.add(spin)
    spin.add(model)
    scene.add(tilt)
    const ringAnchor = new THREE.Group()
    ringAnchor.rotation.x = Math.PI / 2
    const ringSpin = new THREE.Group()
    const ringModel = new THREE.Group()
    ringAnchor.add(ringSpin)
    ringSpin.add(ringModel)
    scene.add(ringAnchor)

    const swing = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, yawVel: 0 }
    let keys: Key[] = []
    let font: Font | null = null
    let lastCount = 0
    let extents = { top: 0, bottom: 0 }
    let zoom = 1
    let disposed = false

    // Bingkai kamera: seluruh benda (cincin di atas sampai rumah di bawah) muat, dengan ruang untuk ayunan.
    const frame = () => {
      if (extents.bottom === 0) return
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const halfW = halfH * camera.aspect
      const height = extents.top + extents.bottom
      const distance = 1.3 * Math.max(height / 2 / halfH, 38 / halfW) * zoom
      const centerY = (extents.top - extents.bottom) / 2
      camera.position.set(0, centerY, distance)
      camera.lookAt(0, centerY, 0)
    }

    const clearModel = () => {
      for (const child of [...model.children]) model.remove(child)
      for (const child of [...ringModel.children]) ringModel.remove(child)
      keys = []
    }

    const letterGeometry = (char: string) => {
      const cached = letterCache.get(char)
      if (cached) return cached
      const created = createLetterGeometry(font!, char, { height: 11.5, maxWidth: 14, depth: LETTER_DEPTH, bevel: 0.35 })
      letterCache.set(char, created)
      return created
    }

    const addMesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(x, y, z)
      parent.add(mesh)
      return mesh
    }

    // Telinga di rumah -> kait lobster (masuk ke lubang telinga) -> mata kait -> tiga mata rantai -> ring lobster besar
    // (lingkaran dengan pangkal berbentuk hati, tuas pembuka di samping, dan mata kecil tempat rantai menggantung).
    // Bidang tiap bagian bergantian supaya saling mengait. Mengembalikan posisi pivot (mata ring besar) pada sumbu panjang.
    const buildHardware = (endX: number) => {
      const hardware = new THREE.Group()
      hardware.rotation.y = -Math.PI / 2
      model.add(hardware)
      const staticHardware = new THREE.Group()
      staticHardware.rotation.y = -Math.PI / 2
      ringModel.add(staticHardware)

      const y = HARDWARE_Y
      const lugX = endX - (LUG_EXTENT - LUG_RADIUS)
      addMesh(hardware, lugGeometry, housingMaterial, lugX, 0, 0)

      // Ujung gemuk kait berada di dalam lubang dan melingkari dinding telinga di sisi luar lubang (bidang XY, searah lubang).
      const clawX = lugX + 1.2 - CLAW_HALF_LENGTH
      addMesh(hardware, clawGeometry, hardwareMaterial, clawX, y, 0)
      const clawLever = addMesh(hardware, leverGeometry, hardwareMaterial, clawX + 1, y + CLAW_HALF_WIDTH * 0.85, 0)
      clawLever.rotation.z = -0.25
      const clawEyeX = clawX - CLAW_HALF_LENGTH - 1.1
      const clawEye = addMesh(hardware, eyeGeometry, hardwareMaterial, clawEyeX, y, 0)
      clawEye.rotation.x = Math.PI / 2

      // Mata rantai pertama tegak lurus mata kait, berikutnya bergantian.
      let rightEnd = clawEyeX + 0.6
      let leftEnd = rightEnd
      for (let index = 0; index < 3; index += 1) {
        const centerX = rightEnd - 3
        const link = addMesh(hardware, linkGeometry, hardwareMaterial, centerX, y, 0)
        if (index % 2 === 1) link.rotation.x = Math.PI / 2
        leftEnd = centerX - 3
        rightEnd = leftEnd + 1.5
      }

      // Mata ring besar mengait mata rantai terakhir (bidang menghadap kamera), lalu pangkal hati dan lingkaran besar.
      const y2 = y - RING_DROP
      const ringEyeX = leftEnd + 0.6
      const ringEye = addMesh(staticHardware, eyeGeometry, hardwareMaterial, ringEyeX, y2, 0)
      ringEye.rotation.x = Math.PI / 2
      const baseX = ringEyeX - 3.2
      const heart = addMesh(staticHardware, heartGeometry, hardwareMaterial, baseX + 1.1, y2, 0)
      heart.scale.set(2.2, 1.35, 2.9)
      const ringCenter = baseX - RING_RADIUS
      const ring = addMesh(staticHardware, ringGeometry, hardwareMaterial, ringCenter, y2, 0)
      ring.rotation.x = Math.PI / 2
      // Tuas pembuka menonjol ke samping dekat pangkal, seperti ring lobster asli.
      const trigger = addMesh(staticHardware, triggerGeometry, hardwareMaterial, baseX - 1.6, y2, 5.4)
      trigger.rotation.x = Math.PI / 2
      trigger.rotation.z = 0.9
      return ringEyeX
    }

    const build = (value: string) => {
      if (!font) return
      clearModel()
      const chars = [...value]
      if (chars.length === 0) {
        lastCount = 0
        extents = { top: 0, bottom: 0 }
        return
      }
      const width = CELL + (chars.length - 1) * PITCH

      chars.forEach((char, index) => {
        const z = (index - (chars.length - 1) / 2) * PITCH
        addMesh(model, floorGeometry, housingMaterial, 0, 0, z)
        addMesh(model, wallGeometry, housingMaterial, 0, 0, z)

        const group = new THREE.Group()
        group.position.set(0, 0, z)
        addMesh(group, keyGeometry, keyMaterial, 0, KEY_REST_Y, 0)
        addMesh(group, letterGeometry(char), letterMaterial, 0, KEY_REST_Y + KEY_HEIGHT - 0.05, 0)
        group.userData.key = index
        model.add(group)
        keys.push({ group, offset: 0, pressed: false })
      })
      const pivotZ = buildHardware(-width / 2)
      // Titik pivot (ujung bawah ring) menjadi asal koordinat dunia.
      model.position.set(0, -(HARDWARE_Y - RING_DROP), -pivotZ)
      ringModel.position.copy(model.position)
      extents = { top: RING_RADIUS * 2 + 5.5, bottom: width / 2 - pivotZ }

      // Sedikit goyangan saat model baru terpasang, supaya terasa menggantung.
      swing.vz += 0.6
      if (chars.length !== lastCount) {
        lastCount = chars.length
        frame()
      }
    }

    const resize = () => {
      const { clientWidth, clientHeight } = container
      if (clientWidth === 0 || clientHeight === 0) return
      renderer.setSize(clientWidth, clientHeight, false)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
      frame()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()

    // Suara klik: dimuat di awal, tiap tekanan memutar salinan sendiri supaya klik cepat tidak saling memotong.
    const clickSound = new Audio('/sounds/click.wav')
    clickSound.preload = 'auto'
    const playClick = () => {
      const sound = clickSound.cloneNode() as HTMLAudioElement
      sound.volume = 0.8
      void sound.play().catch(() => undefined)
    }

    // Satu gestur, dua arti: sentuh keycap tanpa bergeser = menekan; bergeser lebih dari ambang = memutar dan mendorong ayunan.
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let activeKey: Key | null = null
    let pointerDown = false
    let dragging = false
    let startX = 0
    let startY = 0
    let lastX = 0
    let lastY = 0
    let lastTime = 0

    const pickKey = (event: PointerEvent): Key | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(keys.map(key => key.group), true)[0]
      if (!hit) return null
      let object: THREE.Object3D | null = hit.object
      while (object && object.userData.key === undefined) object = object.parent
      return object ? keys[object.userData.key as number] : null
    }

    const onPointerDown = (event: PointerEvent) => {
      pointerDown = true
      dragging = false
      startX = lastX = event.clientX
      startY = lastY = event.clientY
      lastTime = event.timeStamp
      try {
        renderer.domElement.setPointerCapture(event.pointerId)
      } catch {
        // Tanpa capture, gestur tetap jalan selama pointer berada di atas canvas.
      }
      const key = pickKey(event)
      if (key) {
        activeKey = key
        key.pressed = true
        playClick()
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!pointerDown) return
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY
      lastX = event.clientX
      lastY = event.clientY
      if (!dragging && Math.hypot(event.clientX - startX, event.clientY - startY) > DRAG_THRESHOLD) {
        dragging = true
        if (activeKey) activeKey.pressed = false
        activeKey = null
      }
      if (!dragging) return
      const dt = Math.max((event.timeStamp - lastTime) / 1000, 0.008)
      lastTime = event.timeStamp
      swing.yaw += dx * YAW_PER_PIXEL
      swing.yawVel = THREE.MathUtils.clamp((dx * YAW_PER_PIXEL) / dt, -10, 10)
      swing.vz += dx * 0.006
      swing.vx += dy * 0.004
    }

    const onPointerUp = (event: PointerEvent) => {
      pointerDown = false
      dragging = false
      if (activeKey) activeKey.pressed = false
      activeKey = null
      try {
        if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId)
      } catch {
        // Capture sudah dilepas browser.
      }
    }

    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      zoom = THREE.MathUtils.clamp(zoom * (1 + event.deltaY * 0.001), 0.55, 1.5)
      frame()
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('pointercancel', onPointerUp)
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false })

    const clock = new THREE.Clock()
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 1 / 30)
      for (const key of keys) {
        const target = key.pressed ? -KEY_TRAVEL : 0
        key.offset += (target - key.offset) * 0.35
        key.group.position.y = key.offset
      }
      // Ayunan: dua sumbu (kiri-kanan dan depan-belakang), pegas + redaman.
      swing.vx += (-STIFFNESS * swing.x - DAMPING * swing.vx) * dt
      swing.vz += (-STIFFNESS * swing.z - DAMPING * swing.vz) * dt
      swing.x = THREE.MathUtils.clamp(swing.x + swing.vx * dt, -MAX_SWING, MAX_SWING)
      swing.z = THREE.MathUtils.clamp(swing.z + swing.vz * dt, -MAX_SWING, MAX_SWING)
      // Putaran di sumbu gantung: diikuti jari saat drag, lalu meluncur dan melambat (inersia).
      if (dragging) {
        swing.yawVel *= Math.exp(-12 * dt)
      } else {
        swing.yaw += swing.yawVel * dt
        swing.yawVel *= Math.exp(-YAW_FRICTION * dt)
      }
      tilt.rotation.set(swing.x, 0, swing.z)
      spin.rotation.z = swing.yaw
      ringSpin.rotation.z = swing.yaw
      renderer.render(scene, camera)
    })

    applyTextRef.current = value => build(value)
    applyColorsRef.current = () => {
      keyMaterial.color.set(colorsRef.current.keyColor)
      housingMaterial.color.set(colorsRef.current.housingColor)
      hardwareMaterial.color.set(colorsRef.current.housingColor)
      letterMaterial.color.set(colorsRef.current.letterColor)
    }

    const loadFont = async () => {
      statusRef.current('loading')
      try {
        const response = await fetch('/fonts/fredoka-700.woff')
        if (!response.ok) throw new Error('font')
        const parsed = parse(await response.arrayBuffer())
        if (disposed) return
        font = parsed
        build(textRef.current)
        statusRef.current('ready')
      } catch {
        if (!disposed) statusRef.current('error')
      }
    }
    void loadFont()

    return () => {
      disposed = true
      applyTextRef.current = null
      applyColorsRef.current = null
      renderer.setAnimationLoop(null)
      observer.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('pointercancel', onPointerUp)
      renderer.domElement.removeEventListener('wheel', onWheel)
      clickSound.src = ''
      clearModel()
      for (const geometry of letterCache.values()) geometry.dispose()
      for (const material of [housingMaterial, keyMaterial, letterMaterial, hardwareMaterial]) material.dispose()
      for (const geometry of [floorGeometry, wallGeometry, keyGeometry, lugGeometry, clawGeometry, eyeGeometry, linkGeometry, ringGeometry, heartGeometry, leverGeometry, triggerGeometry]) geometry.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={containerRef} className="h-full w-full" role="img" aria-label="Pratinjau 3D clicker yang menggantung: geser untuk memutar, tekan keycap untuk mencoba" />
}

export default ClickerViewer
