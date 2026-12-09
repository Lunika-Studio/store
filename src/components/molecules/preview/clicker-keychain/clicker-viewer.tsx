import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { parse, type Font } from 'opentype.js'
import type { PreviewCaptureRef } from '@/types/preview'
import { createThumbnailCapture } from '../shared/capture-thumbnail'
import { CELL, PITCH } from './utils/dimensions'
import { createHardwareKit, RING_DROP, RING_RADIUS } from '../shared/keychain-hardware'
import { KEYCAP_LETTER_HEIGHT, KEYCAP_SURFACE_Y, MAX_HOUSING_CELLS, loadCharacterModel, loadHousingGeometry, loadKeycapSet, type CharacterModel, type KeycapSet } from './utils/clicker-assets'
import { CHARACTERS_PATH, type CharacterOption } from './utils/characters'
import { createLetterGeometry } from './utils/letter-geometry'

export type ViewerStatus = 'loading' | 'ready' | 'error'

interface ClickerViewerProps {
  captureRef: PreviewCaptureRef
  text: string
  keyColor: string
  housingColor: string
  letterColor: string
  /** Karakter di ujung rumah (menggantikan telinga gantungan); null = clicker biasa dengan telinga. */
  character?: CharacterOption | null
  onStatus: (status: ViewerStatus) => void
}

// Ukuran dalam mm; CELL dan PITCH dibagi dengan info ukuran di halaman (utils/dimensions.ts).
// Keycap diam setinggi ini (pusat keycap) di atas alas rumah: alasnya duduk di cekungan rumah dan hurufnya menonjol di atas bibir rumah.
const KEY_REST_Y = 20.9
const KEY_TRAVEL = 3
// Angka tidak ada di model keycap, jadi dibuat dari font di atas alas keycap polos, setebal huruf model.
const DIGIT_DEPTH = 2
const DIGIT_MAX_WIDTH = 11
// Fisika ayunan: pegas sederhana (gravitasi) dengan redaman, sudut dalam radian.
const STIFFNESS = 18
const DAMPING = 1.4
const MAX_SWING = 0.55
const YAW_PER_PIXEL = 0.012
const YAW_FRICTION = 2.6
const DRAG_THRESHOLD = 8
// Telinga gantungan sudah bagian dari model rumah (tebal 5 mm, lubang di 2,5 mm dari ujung badan, tengah lubang di tengah tebal).
const LUG_HEIGHT = 5
const LUG_HOLE_OFFSET = 2.5
const HARDWARE_Y = LUG_HEIGHT / 2
const RING_EXTENT = RING_RADIUS * 2 + 5.5

interface Key { group: THREE.Group; offset: number; pressed: boolean }

const ClickerViewer = ({ text, keyColor, housingColor, letterColor, character = null, onStatus, captureRef }: ClickerViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef(text)
  const colorsRef = useRef({ keyColor, housingColor, letterColor })
  const applyTextRef = useRef<((value: string) => void) | null>(null)
  const applyColorsRef = useRef<(() => void) | null>(null)
  const applyCharacterRef = useRef<(() => void) | null>(null)
  const characterRef = useRef(character)
  const statusRef = useRef(onStatus)

  useEffect(() => { statusRef.current = onStatus }, [onStatus])

  useEffect(() => {
    textRef.current = text
    applyTextRef.current?.(text)
  }, [text])

  useEffect(() => {
    characterRef.current = character
    applyCharacterRef.current?.()
  }, [character])

  useEffect(() => {
    colorsRef.current = { keyColor, housingColor, letterColor }
    applyColorsRef.current?.()
  }, [keyColor, housingColor, letterColor])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    captureRef.current = null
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

    const housingMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.housingColor, roughness: 0.5, vertexColors: true })
    const keyMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.keyColor, roughness: 0.42 })
    const letterMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.letterColor, roughness: 0.34 })
    // Gantungan berlapis cat (enamel) dengan warna yang sama seperti rumah, jadi sedikit mengilap tapi tidak seperti logam polos.
    const hardwareMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.housingColor, metalness: 0.2, roughness: 0.32 })
    const hardwareKit = createHardwareKit(hardwareMaterial)
    const letterCache = new Map<string, THREE.BufferGeometry>()
    const housings = new Map<string, THREE.BufferGeometry>()
    const housingLoads = new Map<string, Promise<void>>()
    const characters = new Map<string, CharacterModel>()
    const characterLoads = new Map<string, Promise<void>>()
    let lastCharacter: string | null = null
    let keycaps: KeycapSet | null = null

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
    let renderedText = ''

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

    const digitGeometry = (char: string) => {
      const cached = letterCache.get(char)
      if (cached) return cached
      const created = createLetterGeometry(font!, char, { height: KEYCAP_LETTER_HEIGHT, maxWidth: DIGIT_MAX_WIDTH, depth: DIGIT_DEPTH, bevel: 0.3 })
      letterCache.set(char, created)
      return created
    }

    const addMesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(x, y, z)
      parent.add(mesh)
      return mesh
    }

    // Telinga di rumah -> kait lobster (masuk ke lubang telinga) -> rantai -> ring lobster besar (lihat shared/keychain-hardware.ts).
    // Mengembalikan posisi pivot (mata ring besar) pada sumbu panjang.
    const buildHardware = (endX: number, holeOffset: number, holeY: number, holeX: number) => {
      const lugX = endX - holeOffset
      const parts = hardwareKit.build(lugX, holeY)
      parts.swinging.rotation.y = -Math.PI / 2
      parts.fixed.rotation.y = -Math.PI / 2
      parts.swinging.position.x = holeX
      parts.fixed.position.x = holeX
      model.add(parts.swinging)
      ringModel.add(parts.fixed)
      return parts.pivotX
    }

    // Model rumah N sel dimuat sekali dan disimpan; sebelum siap, model lama tetap tampil.
    const ensureHousing = (cells: number, bare: boolean) => {
      const key = `${bare ? 'bare' : 'lug'}-${cells}`
      const pending = housingLoads.get(key)
      if (pending) return pending
      const load = loadHousingGeometry(cells, bare).then(geometry => {
        if (disposed) geometry.dispose()
        else housings.set(key, geometry)
      })
      housingLoads.set(key, load)
      load.catch(() => housingLoads.delete(key))
      return load
    }

    const ensureCharacter = (option: CharacterOption) => {
      const pending = characterLoads.get(option.key)
      if (pending) return pending
      const load = loadCharacterModel(`${CHARACTERS_PATH}/${option.file}`).then(model => {
        if (disposed) model.dispose()
        else characters.set(option.key, model)
      })
      characterLoads.set(option.key, load)
      load.catch(() => characterLoads.delete(option.key))
      return load
    }

    const build = (value: string) => {
      const kit = keycaps
      if (!font || !kit) return
      const chars = [...value]
      if (chars.length === 0) {
        clearModel()
        lastCount = 0
        extents = { top: 0, bottom: 0 }
        renderedText = value
        return
      }
      const option = characterRef.current
      const housing = housings.get(`${option ? 'bare' : 'lug'}-${chars.length}`)
      const characterModel = option ? characters.get(option.key) : null
      if (!housing || (option && !characterModel)) {
        const needs = [housing ? Promise.resolve() : ensureHousing(chars.length, Boolean(option)), option && !characterModel ? ensureCharacter(option) : Promise.resolve()]
        void Promise.all(needs).then(() => { if (!disposed && textRef.current === value && characterRef.current === option) build(value) }, () => {
          // Karakter gagal dimuat: kembali ke clicker biasa supaya preview tetap bisa dipakai.
          if (option && !disposed) {
            characterRef.current = null
            build(value)
          } else statusRef.current('error')
        })
        return
      }
      clearModel()
      const width = CELL + (chars.length - 1) * PITCH
      addMesh(model, housing, housingMaterial, 0, 0, 0)
      if (characterModel) {
        const instance = characterModel.group.clone(true)
        // Blok belakang karakter memakai bahan rumah supaya warnanya menyatu dengan rumah.
        instance.traverse(node => { if (node instanceof THREE.Mesh && node.name === 'blok') node.material = housingMaterial })
        instance.position.z = -width / 2
        model.add(instance)
      }

      chars.forEach((char, index) => {
        const z = (index - (chars.length - 1) / 2) * PITCH
        const group = new THREE.Group()
        group.position.set(0, 0, z)
        addMesh(group, kit.base, keyMaterial, 0, KEY_REST_Y, 0)
        const letter = kit.letters.get(char)
        if (letter) addMesh(group, letter, letterMaterial, 0, KEY_REST_Y, 0)
        else addMesh(group, digitGeometry(char), letterMaterial, 0, KEY_REST_Y + KEYCAP_SURFACE_Y, 0)
        group.userData.key = index
        model.add(group)
        keys.push({ group, offset: 0, pressed: false })
      })
      const pivotZ = option ? buildHardware(-width / 2, option.loopOffset, option.holeZ, option.loopX) : buildHardware(-width / 2, LUG_HOLE_OFFSET, HARDWARE_Y, 0)
      // Titik pivot (ujung bawah ring) menjadi asal koordinat dunia.
      model.position.set(0, -((option?.holeZ ?? HARDWARE_Y) - RING_DROP), -pivotZ)
      ringModel.position.copy(model.position)
      extents = { top: RING_EXTENT, bottom: width / 2 - pivotZ }

      // Sedikit goyangan saat model baru terpasang, supaya terasa menggantung.
      swing.vz += 0.6
      if (chars.length !== lastCount || lastCharacter !== (option?.key ?? null)) {
        lastCount = chars.length
        lastCharacter = option?.key ?? null
        frame()
      }
      renderedText = value
      // Muat rumah tetangga lebih awal supaya mengetik atau menghapus satu huruf tidak menunggu.
      for (const next of [chars.length - 1, chars.length + 1]) if (next >= 1 && next <= MAX_HOUSING_CELLS && !housings.has(`${option ? 'bare' : 'lug'}-${next}`)) void ensureHousing(next, Boolean(option)).catch(() => undefined)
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
    applyCharacterRef.current = () => { if (keycaps) build(textRef.current) }
    applyColorsRef.current = () => {
      keyMaterial.color.set(colorsRef.current.keyColor)
      housingMaterial.color.set(colorsRef.current.housingColor)
      hardwareMaterial.color.set(colorsRef.current.housingColor)
      letterMaterial.color.set(colorsRef.current.letterColor)
    }

    const loadAssets = async () => {
      statusRef.current('loading')
      try {
        const response = await fetch('/fonts/fredoka-700.woff')
        if (!response.ok) throw new Error('font')
        const [parsed, loadedKeycaps] = await Promise.all([response.arrayBuffer().then(parse), loadKeycapSet()])
        if (disposed) {
          loadedKeycaps.dispose()
          return
        }
        font = parsed
        keycaps = loadedKeycaps
        const first = Math.min(Math.max([...textRef.current].length, 1), MAX_HOUSING_CELLS)
        const option = characterRef.current
        await Promise.all([ensureHousing(first, Boolean(option)), option ? ensureCharacter(option) : Promise.resolve()]).catch(() => {
          if (!option) throw new Error('housing')
          characterRef.current = null
        })
        if (characterRef.current === null) await ensureHousing(first, false)
        if (disposed) return
        build(textRef.current)
        statusRef.current('ready')
      } catch {
        if (!disposed) statusRef.current('error')
      }
    }
    captureRef.current = createThumbnailCapture(renderer, scene, camera, [tilt, spin, ringSpin], () => !disposed && keys.length > 0 && renderedText === textRef.current)
    void loadAssets()

    return () => {
      disposed = true
      captureRef.current = null
      applyTextRef.current = null
      applyColorsRef.current = null
      applyCharacterRef.current = null
      renderer.setAnimationLoop(null)
      observer.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('pointercancel', onPointerUp)
      renderer.domElement.removeEventListener('wheel', onWheel)
      clickSound.src = ''
      clearModel()
      for (const geometry of [...letterCache.values(), ...housings.values()]) geometry.dispose()
      for (const model of characters.values()) model.dispose()
      keycaps?.dispose()
      for (const material of [housingMaterial, keyMaterial, letterMaterial, hardwareMaterial]) material.dispose()
      hardwareKit.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={containerRef} className="h-full w-full" role="img" aria-label="Tampilan 3D clicker yang menggantung: geser untuk memutar, tekan keycap untuk mencoba" />
}

export default ClickerViewer
