import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { parse, type Font } from 'opentype.js'
import type { PreviewCaptureRef } from '@/types/preview'
import { createThumbnailCapture } from '../shared/capture-thumbnail'
import { createHardwareKit, RING_RADIUS } from '../shared/keychain-hardware'
import { getNameFont } from './utils/fonts'
import { engraveNameBase } from './utils/stamped-base'
import { BASE_THICKNESS, createNamePlate, LETTER_RAISE } from './utils/name-plate'

export type ViewerStatus = 'loading' | 'ready' | 'error'

export interface NameSize { length: number; width: number; height: number }

interface NameViewerProps {
  captureRef: PreviewCaptureRef
  text: string
  fontKey: string
  bodyColor: string
  fontColor: string
  onStatus: (status: ViewerStatus) => void
  onSize: (size: NameSize | null) => void
}

// Fisika ayunan dan gestur sama dengan clicker: pegas dengan redaman, putaran di sumbu gantung dengan inersia.
const STIFFNESS = 18
const DAMPING = 1.4
const MAX_SWING = 0.55
const YAW_PER_PIXEL = 0.012
const YAW_FRICTION = 2.6
const DRAG_THRESHOLD = 8
const RING_EXTENT = RING_RADIUS * 2 + 5.5
const BASE_BEVEL = 0.4
const LETTER_BEVEL = 0.25

const NameViewer = ({ text, fontKey, bodyColor, fontColor, onStatus, onSize, captureRef }: NameViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const requestRef = useRef({ text, fontKey })
  const colorsRef = useRef({ bodyColor, fontColor })
  const applyRef = useRef<(() => void) | null>(null)
  const applyColorsRef = useRef<(() => void) | null>(null)
  const statusRef = useRef(onStatus)
  const sizeRef = useRef(onSize)

  useEffect(() => {
    statusRef.current = onStatus
    sizeRef.current = onSize
  }, [onStatus, onSize])

  useEffect(() => {
    requestRef.current = { text, fontKey }
    applyRef.current?.()
  }, [text, fontKey])

  useEffect(() => {
    colorsRef.current = { bodyColor, fontColor }
    applyColorsRef.current?.()
  }, [bodyColor, fontColor])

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

    const baseMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.bodyColor, roughness: 0.5, vertexColors: true })
    const letterMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.fontColor, roughness: 0.38 })
    // Gantungan berlapis cat dengan warna yang sama seperti huruf.
    const hardwareMaterial = new THREE.MeshStandardMaterial({ color: colorsRef.current.fontColor, metalness: 0.2, roughness: 0.32 })
    const hardwareKit = createHardwareKit(hardwareMaterial)

    // Pohon objek: tilt (ayunan di titik gantung) -> spin (putar di sumbu gantung) -> model. Ring besar tidak ikut berayun.
    const tilt = new THREE.Group()
    const spin = new THREE.Group()
    const model = new THREE.Group()
    tilt.add(spin)
    spin.add(model)
    scene.add(tilt)
    const ringSpin = new THREE.Group()
    const ringModel = new THREE.Group()
    ringSpin.add(ringModel)
    scene.add(ringSpin)

    const swing = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, yawVel: 0 }
    const fonts = new Map<string, Font>()
    let plateGeometries: THREE.BufferGeometry[] = []
    let extents = { top: 0, bottom: 0 }
    let zoom = 1
    let framedFor = ''
    let disposed = false
    let token = 0
    let renderedFor = ''

    // Bingkai kamera: seluruh benda (ring di atas sampai ujung papan) muat, dengan ruang untuk ayunan.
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
      for (const geometry of plateGeometries) geometry.dispose()
      plateGeometries = []
    }

    // Sumbu lokal gantungan (x = arah rantai menjauhi telinga, y = sumbu lubang) dipetakan ke dunia: rantai ke atas, lubang ke kamera.
    const hardwareMatrix = (z: number) => new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)).setPosition(0, 0, z)

    const build = (font: Font, value: string) => {
      clearModel()
      const plate = createNamePlate(font, value)
      if (!plate) {
        extents = { top: 0, bottom: 0 }
        sizeRef.current(null)
        return
      }
      // Dasar dan huruf berbaring di bidang XY menghadap kamera; teks memanjang ke +x dari lubang telinga di titik asal.
      let baseGeometry: THREE.BufferGeometry = new THREE.ExtrudeGeometry(plate.baseShapes, {
        depth: BASE_THICKNESS - BASE_BEVEL * 2, bevelEnabled: true, bevelThickness: BASE_BEVEL, bevelSize: BASE_BEVEL, bevelSegments: 3, curveSegments: 8,
      })
      baseGeometry.translate(0, 0, BASE_BEVEL)
      baseGeometry = engraveNameBase(baseGeometry, plate)
      const letterGeometry = new THREE.ExtrudeGeometry(plate.letterShapes, {
        depth: LETTER_RAISE - LETTER_BEVEL * 2 + 0.1, bevelEnabled: true, bevelThickness: LETTER_BEVEL, bevelSize: LETTER_BEVEL, bevelSegments: 2, curveSegments: 8,
      })
      letterGeometry.translate(0, 0, BASE_THICKNESS - 0.1 + LETTER_BEVEL)
      plateGeometries = [baseGeometry, letterGeometry]

      // Papan digantung di telinga kirinya: diputar supaya teks terbaca dari atas ke bawah, ujung kiri (telinga) di atas.
      const plateGroup = new THREE.Group()
      plateGroup.rotation.z = -Math.PI / 2
      plateGroup.add(new THREE.Mesh(baseGeometry, baseMaterial), new THREE.Mesh(letterGeometry, letterMaterial))
      model.add(plateGroup)

      const parts = hardwareKit.build(0, 0)
      const matrix = hardwareMatrix(BASE_THICKNESS / 2)
      for (const group of [parts.swinging, parts.fixed]) {
        group.matrixAutoUpdate = false
        group.matrix.copy(matrix)
      }
      model.add(parts.swinging)
      ringModel.add(parts.fixed)

      // Titik pivot (mata ring besar) menjadi asal koordinat dunia.
      const pivotUp = -parts.pivotX
      model.position.set(0, -pivotUp, -BASE_THICKNESS / 2)
      ringModel.position.copy(model.position)
      extents = { top: RING_EXTENT, bottom: pivotUp + plate.size.length }
      // Ukuran papan saja (panjang searah teks termasuk telinga), seperti ukuran clicker: ring dan rantai tidak dihitung.
      sizeRef.current({ length: plate.size.length, width: plate.size.width, height: BASE_THICKNESS + LETTER_RAISE })

      // Sedikit goyangan saat model baru terpasang, supaya terasa menggantung.
      swing.vz += 0.6
      const signature = `${value.length}`
      if (signature !== framedFor) {
        framedFor = signature
        frame()
      }
    }

    const loadFont = async (key: string) => {
      const cached = fonts.get(key)
      if (cached) return cached
      const response = await fetch(getNameFont(key).file)
      if (!response.ok) throw new Error('font')
      const parsed = parse(await response.arrayBuffer())
      fonts.set(key, parsed)
      return parsed
    }

    // Tiap permintaan bernomor: bila teks atau font berganti sebelum font selesai dimuat, hanya permintaan terbaru yang dipakai.
    const apply = async () => {
      const current = ++token
      const { text: value, fontKey: key } = requestRef.current
      if (!fonts.has(key)) statusRef.current('loading')
      try {
        const font = await loadFont(key)
        if (disposed || current !== token) return
        build(font, value)
        renderedFor = `${key}:${value}`
        statusRef.current('ready')
      } catch (error) {
        if (process.env.NODE_ENV !== 'production') console.error('Pratinjau name keychain gagal dibuat', error)
        if (!disposed && current === token) statusRef.current('error')
      }
    }
    applyRef.current = () => { void apply() }
    applyColorsRef.current = () => {
      baseMaterial.color.set(colorsRef.current.bodyColor)
      letterMaterial.color.set(colorsRef.current.fontColor)
      hardwareMaterial.color.set(colorsRef.current.fontColor)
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

    // Satu gestur: ketuk = menyentil ayunan; geser lebih dari ambang = memutar dan mendorong ayunan.
    let pointerDown = false
    let dragging = false
    let startX = 0
    let startY = 0
    let lastX = 0
    let lastY = 0
    let lastTime = 0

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
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!pointerDown) return
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY
      lastX = event.clientX
      lastY = event.clientY
      if (!dragging && Math.hypot(event.clientX - startX, event.clientY - startY) > DRAG_THRESHOLD) dragging = true
      if (!dragging) return
      const dt = Math.max((event.timeStamp - lastTime) / 1000, 0.008)
      lastTime = event.timeStamp
      swing.yaw += dx * YAW_PER_PIXEL
      swing.yawVel = THREE.MathUtils.clamp((dx * YAW_PER_PIXEL) / dt, -10, 10)
      swing.vz += dx * 0.006
      swing.vx += dy * 0.004
    }

    const onPointerUp = (event: PointerEvent) => {
      if (pointerDown && !dragging) swing.vz += 0.9
      pointerDown = false
      dragging = false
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
      spin.rotation.y = swing.yaw
      ringSpin.rotation.y = swing.yaw
      renderer.render(scene, camera)
    })

    captureRef.current = createThumbnailCapture(renderer, scene, camera, [tilt, spin, ringSpin], () => !disposed && extents.bottom > 0 && renderedFor === `${requestRef.current.fontKey}:${requestRef.current.text}`)
    void apply()

    return () => {
      disposed = true
      captureRef.current = null
      applyRef.current = null
      applyColorsRef.current = null
      renderer.setAnimationLoop(null)
      observer.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('pointercancel', onPointerUp)
      renderer.domElement.removeEventListener('wheel', onWheel)
      clearModel()
      for (const material of [baseMaterial, letterMaterial, hardwareMaterial]) material.dispose()
      hardwareKit.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={containerRef} className="h-full w-full" role="img" aria-label="Tampilan 3D name keychain yang menggantung: geser untuk memutar, ketuk untuk menyentil" />
}

export default NameViewer
