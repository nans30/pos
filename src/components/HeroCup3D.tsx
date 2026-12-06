import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

interface HeroCup3DProps {
  drinkId: string
  drinkName: string
  fallbackImage: string
  theme: 'dark' | 'light'
  toppingId?: string
  compact?: boolean
  pulseKey?: number
}

interface FlavorPalette {
  baseTop: string
  baseMid: string
  baseBottom: string
  syrupDark: string
  syrupMid: string
  creamBlend: string
  drizzle: string
  specks?: boolean
}

const FLAVORS: Record<string, FlavorPalette> = {
  'mocha-frapp': {
    baseTop: '#78482D',
    baseMid: '#562E18',
    baseBottom: '#2E1408',
    syrupDark: '#1C0903',
    syrupMid: '#3C1909',
    creamBlend: '#B38562',
    drizzle: '#220B03',
  },
  'caramel-latte': {
    baseTop: '#DF9B42',
    baseMid: '#BA6E1B',
    baseBottom: '#783B09',
    syrupDark: '#7C3905',
    syrupMid: '#C86D14',
    creamBlend: '#F5D696',
    drizzle: '#A85008',
  },
  'vanilla-bean': {
    baseTop: '#EFE3C8',
    baseMid: '#E0CEA8',
    baseBottom: '#C4AD82',
    syrupDark: '#9A7D52',
    syrupMid: '#C9B186',
    creamBlend: '#FAF4E6',
    drizzle: '#9E8052',
    specks: true,
  },
  'hazelnut-brew': {
    baseTop: '#8A5F38',
    baseMid: '#57351A',
    baseBottom: '#241206',
    syrupDark: '#231005',
    syrupMid: '#4E2B12',
    creamBlend: '#D6B184',
    drizzle: '#5A3114',
  },
}

// Fast 512x512 procedural marbled texture (no heavy canvas blur filter)
function createLiquidTexture(palette: FlavorPalette): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, 0, size)
  grad.addColorStop(0, palette.baseTop)
  grad.addColorStop(0.5, palette.baseMid)
  grad.addColorStop(1, palette.baseBottom)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Soft blended milk/cream clouds
  for (let i = 0; i < 28; i++) {
    const cx = Math.random() * size
    const cy = Math.random() * size
    const rx = 32 + Math.random() * 76
    const ry = 14 + Math.random() * 34
    const cloud = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx)
    cloud.addColorStop(0, i % 3 === 0 ? palette.creamBlend : palette.baseTop)
    cloud.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.save()
    ctx.globalAlpha = 0.25
    ctx.translate(cx, cy)
    ctx.scale(1, ry / rx)
    ctx.beginPath()
    ctx.arc(0, 0, rx, 0, Math.PI * 2)
    ctx.fillStyle = cloud
    ctx.fill()
    ctx.restore()
  }

  // Organic chocolate/caramel swirl ribbons
  const bands = [130, 280, 395]
  for (const baseY of bands) {
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath()
      ctx.moveTo(0, baseY)
      for (let x = 0; x <= size; x += 24) {
        const y =
          baseY +
          Math.sin((x / size) * Math.PI * 4 + baseY * 0.02) * 22 +
          Math.cos((x / size) * Math.PI * 6 + layer * 1.2) * 9
        ctx.lineTo(x, y)
      }
      ctx.lineWidth = layer === 0 ? 38 : 16
      ctx.strokeStyle = layer === 0 ? palette.syrupMid : palette.syrupDark
      ctx.globalAlpha = layer === 0 ? 0.35 : 0.65
      ctx.lineCap = 'round'
      ctx.stroke()
    }
  }

  // Fine ice crystal grain
  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    ctx.globalAlpha = 0.1
    ctx.fillStyle = i % 2 === 0 ? '#FFF9EE' : '#180A04'
    ctx.fillRect(x, y, 2, 2)
  }

  if (palette.specks) {
    ctx.globalAlpha = 0.78
    ctx.fillStyle = '#332011'
    for (let i = 0; i < 140; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      ctx.beginPath()
      ctx.arc(x, y, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, 256, 256)
  ctx.beginPath()
  ctx.arc(128, 128, 108, 0, Math.PI * 2)
  ctx.fillStyle = '#790D16'
  ctx.fill()
  ctx.lineWidth = 7
  ctx.strokeStyle = '#F5EFE1'
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(128, 128, 86, 0, Math.PI * 2)
  ctx.setLineDash([6, 6])
  ctx.lineWidth = 3
  ctx.strokeStyle = '#E5D3AF'
  ctx.stroke()
  ctx.setLineDash([])

  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 40 : 17
    const angle = (i * Math.PI) / 5 - Math.PI / 2
    const x = 128 + Math.cos(angle) * r
    const y = 114 + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fillStyle = '#F5EFE1'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(128, 128, 56, 0.25 * Math.PI, 0.75 * Math.PI)
  ctx.strokeStyle = '#E5D3AF'
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export default function HeroCup3D({
  drinkId,
  drinkName,
  fallbackImage,
  theme,
  toppingId = 'whip',
  compact = false,
  pulseKey = 0,
}: HeroCup3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const liquidMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const drizzleMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null)
  const plasticMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null)
  const whipMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const whipGroupRef = useRef<THREE.Group | null>(null)
  const foamMeshRef = useRef<THREE.Mesh | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const textureCacheRef = useRef<Map<string, THREE.CanvasTexture>>(new Map())
  const bounceEnergyRef = useRef<number>(0)
  const spinBoostRef = useRef<number>(0)

  const [webglFailed, setWebglFailed] = useState<boolean>(false)
  const [isDragging, setIsDragging] = useState<boolean>(false)

  // Trigger a satisfying spring-bounce + smooth swirl impulse whenever an ingredient changes
  useEffect(() => {
    if (pulseKey > 0) {
      bounceEnergyRef.current = 1
      spinBoostRef.current = 0.24
    }
  }, [pulseKey])

  // Live topping visibility toggle (Whipped Cream / Cold Foam / No Topping)
  useEffect(() => {
    if (whipGroupRef.current) {
      whipGroupRef.current.visible = toppingId === 'whip'
    }
    if (foamMeshRef.current) {
      foamMeshRef.current.visible = toppingId === 'foam'
    }
  }, [toppingId])

  // Instant cached flavor swap
  useEffect(() => {
    const palette = FLAVORS[drinkId] ?? FLAVORS['mocha-frapp']
    if (liquidMatRef.current) {
      let cached = textureCacheRef.current.get(drinkId)
      if (!cached) {
        cached = createLiquidTexture(palette)
        textureCacheRef.current.set(drinkId, cached)
      }
      liquidMatRef.current.map = cached
      liquidMatRef.current.needsUpdate = true
    }
    if (drizzleMatRef.current) {
      drizzleMatRef.current.color.set(palette.drizzle)
      drizzleMatRef.current.needsUpdate = true
    }
  }, [drinkId])

  // Adapt lighting & plastic rim contrast cleanly for Light Mode vs Dark Mode
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.toneMappingExposure = theme === 'light' ? 0.92 : 1.08
    }
    if (plasticMatRef.current) {
      plasticMatRef.current.color.set(theme === 'light' ? '#F5EFE1' : '#FFFFFF')
      plasticMatRef.current.opacity = theme === 'light' ? 0.30 : 0.24
      plasticMatRef.current.needsUpdate = true
    }
    if (whipMatRef.current) {
      whipMatRef.current.color.set(theme === 'light' ? '#F6ECDA' : '#FFFBF2')
      whipMatRef.current.needsUpdate = true
    }
  }, [theme])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      })
    } catch {
      setWebglFailed(true)
      return
    }

    rendererRef.current = renderer
    const width = container.clientWidth || 360
    const height = container.clientHeight || 420
    // Cap DPR at 1.5 for smooth, lightweight rendering
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(width, height, false)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = theme === 'light' ? 0.92 : 1.08
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTex

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100)
    camera.position.set(0, 0.35, 7.15)

    // Studio lights
    const keyLight = new THREE.DirectionalLight('#FFF7E8', 2.0)
    keyLight.position.set(4.2, 5.8, 5.0)
    scene.add(keyLight)

    const rimLightLeft = new THREE.DirectionalLight('#FFFFFF', 1.4)
    rimLightLeft.position.set(-5.0, 3.0, -2.0)
    scene.add(rimLightLeft)

    const rimLightRight = new THREE.DirectionalLight('#224F10', 0.9)
    rimLightRight.position.set(4.5, 1.2, -3.5)
    scene.add(rimLightRight)

    const cupGroup = new THREE.Group()
    cupGroup.rotation.z = -0.11
    cupGroup.rotation.x = 0.08
    scene.add(cupGroup)

    const initialPalette = FLAVORS[drinkId] ?? FLAVORS['mocha-frapp']
    const initialTex = createLiquidTexture(initialPalette)
    textureCacheRef.current.set(drinkId, initialTex)

    // 1. Liquid Body (optimized 36 radial segments)
    const liquidProfile = [
      new THREE.Vector2(0.0, -1.26),
      new THREE.Vector2(0.54, -1.26),
      new THREE.Vector2(0.57, -1.16),
      new THREE.Vector2(0.79, 0.56),
      new THREE.Vector2(0.83, 0.84),
      new THREE.Vector2(0.0, 0.84),
    ]
    const liquidGeo = new THREE.LatheGeometry(liquidProfile, 36)
    const liquidMat = new THREE.MeshStandardMaterial({
      map: initialTex,
      roughness: 0.4,
      metalness: 0.03,
    })
    liquidMatRef.current = liquidMat
    cupGroup.add(new THREE.Mesh(liquidGeo, liquidMat))

    // 2. Molded Starbucks Cup Shell (36 segments)
    const cupProfile = [
      new THREE.Vector2(0.56, -1.32),
      new THREE.Vector2(0.6, -1.28),
      new THREE.Vector2(0.59, -1.18),
      new THREE.Vector2(0.61, -1.14),
      new THREE.Vector2(0.82, 0.52),
      new THREE.Vector2(0.845, 0.56),
      new THREE.Vector2(0.835, 0.62),
      new THREE.Vector2(0.865, 0.68),
      new THREE.Vector2(0.855, 0.74),
      new THREE.Vector2(0.89, 0.86),
      new THREE.Vector2(0.955, 0.89),
      new THREE.Vector2(0.955, 0.93),
      new THREE.Vector2(0.885, 0.93),
    ]
    const cupGeo = new THREE.LatheGeometry(cupProfile, 36)
    const plasticMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? '#F5EFE1' : '#FFFFFF',
      transparent: true,
      opacity: theme === 'light' ? 0.30 : 0.24,
      roughness: 0.08,
      metalness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.7,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    plasticMatRef.current = plasticMat
    cupGroup.add(new THREE.Mesh(cupGeo, plasticMat))

    // 3. Curved Front Emblem
    const emblemGeo = new THREE.CylinderGeometry(
      0.77,
      0.71,
      0.7,
      20,
      1,
      true,
      -0.46,
      0.92
    )
    const emblemMat = new THREE.MeshStandardMaterial({
      map: createEmblemTexture(),
      transparent: true,
      roughness: 0.3,
    })
    const emblemMesh = new THREE.Mesh(emblemGeo, emblemMat)
    emblemMesh.position.y = -0.18
    cupGroup.add(emblemMesh)

    // 4. Lightweight Condensation Droplets (90 low-poly instanced beads)
    const dropGeo = new THREE.SphereGeometry(0.02, 6, 6)
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.72,
      roughness: 0.04,
      clearcoat: 1,
      envMapIntensity: 2.0,
    })
    const droplets = new THREE.InstancedMesh(dropGeo, dropMat, 90)
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 90; i++) {
      const t = Math.random()
      const y = -1.16 + t * 1.72
      const radius = 0.605 + t * 0.23
      const angle = Math.random() * Math.PI * 2
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      const s = 0.5 + Math.random() * 1.15
      dummy.scale.set(s * 0.85, s * 1.25, s * 0.65)
      dummy.lookAt(0, y, 0)
      dummy.updateMatrix()
      droplets.setMatrixAt(i, dummy.matrix)
    }
    cupGroup.add(droplets)

    // 5. Sculpted Whipped Cream + Drizzle Group (toggled by toppingId === 'whip')
    const whipGroup = new THREE.Group()
    whipGroup.visible = toppingId === 'whip'
    whipGroupRef.current = whipGroup

    const whipMat = new THREE.MeshStandardMaterial({
      color: theme === 'light' ? '#F6ECDA' : '#FFFBF2',
      roughness: 0.52,
      metalness: 0.01,
    })
    whipMatRef.current = whipMat

    const cushionGeo = new THREE.SphereGeometry(0.76, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)
    cushionGeo.scale(1, 0.52, 1)
    const cushion = new THREE.Mesh(cushionGeo, whipMat)
    cushion.position.y = 0.82
    whipGroup.add(cushion)

    const whipPoints: THREE.Vector3[] = []
    for (let i = 0; i <= 48; i++) {
      const t = i / 48
      const angle = t * Math.PI * 6.8
      const r = (1 - t * 0.9) * 0.65
      const y = 0.92 + t * 0.72
      whipPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r))
    }
    const whipGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(whipPoints), 64, 0.145, 10, false)
    whipGroup.add(new THREE.Mesh(whipGeo, whipMat))

    // 6. Glossy Drizzle Sauce
    const drizzleMat = new THREE.MeshPhysicalMaterial({
      color: initialPalette.drizzle,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 1,
      envMapIntensity: 1.6,
    })
    drizzleMatRef.current = drizzleMat

    const drizzleGeos: THREE.TubeGeometry[] = []
    for (let strand = 0; strand < 2; strand++) {
      const pts: THREE.Vector3[] = []
      const offset = strand * Math.PI
      for (let i = 0; i <= 28; i++) {
        const t = i / 28
        const angle = offset + t * Math.PI * 3.4
        const r = (1 - t * 0.84) * 0.74
        const y = 0.95 + t * 0.73
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r))
      }
      const dGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 44, 0.028, 7, false)
      drizzleGeos.push(dGeo)
      whipGroup.add(new THREE.Mesh(dGeo, drizzleMat))
    }
    cupGroup.add(whipGroup)

    // 6b. Cold Foam Cap (toggled by toppingId === 'foam')
    const foamGeo = new THREE.CylinderGeometry(0.83, 0.81, 0.24, 32)
    const foamMat = new THREE.MeshStandardMaterial({
      color: '#FAF3E6',
      roughness: 0.62,
      metalness: 0.01,
    })
    const foamMesh = new THREE.Mesh(foamGeo, foamMat)
    foamMesh.position.y = 0.82
    foamMesh.visible = toppingId === 'foam'
    foamMeshRef.current = foamMesh
    cupGroup.add(foamMesh)

    // 7. Dome Lid (optimized 32x16)
    const domeGeo = new THREE.SphereGeometry(
      0.895,
      32,
      16,
      0,
      Math.PI * 2,
      0.22,
      Math.PI / 2 - 0.22
    )
    const domeMesh = new THREE.Mesh(domeGeo, plasticMat)
    domeMesh.position.y = 0.91
    cupGroup.add(domeMesh)

    // 8. Glossy Amber-Gold Straw (matches specialty caramel/roastery aesthetic)
    const strawGeo = new THREE.CylinderGeometry(0.068, 0.068, 1.38, 18)
    const strawMat = new THREE.MeshPhysicalMaterial({
      color: '#C8852B',
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.9,
    })
    const strawMesh = new THREE.Mesh(strawGeo, strawMat)
    strawMesh.position.set(0.02, 1.88, 0)
    strawMesh.rotation.z = -0.04
    cupGroup.add(strawMesh)

    // 9. Floating Roasted Coffee Beans & Glossy Caramel Cubes
    const beanGeo = new THREE.SphereGeometry(0.13, 12, 10)
    beanGeo.scale(1.3, 0.62, 0.88)
    const beanMat = new THREE.MeshStandardMaterial({
      color: '#34190B',
      roughness: 0.34,
    })
    const bean1 = new THREE.Mesh(beanGeo, beanMat)
    bean1.position.set(-1.18, -0.82, 0.48)
    bean1.rotation.set(0.45, 0.75, 0.25)
    cupGroup.add(bean1)

    const bean2 = new THREE.Mesh(beanGeo, beanMat)
    bean2.position.set(1.16, 0.22, 0.42)
    bean2.rotation.set(-0.2, 1.3, 0.35)
    cupGroup.add(bean2)

    const cubeGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22)
    const cubeMat = new THREE.MeshPhysicalMaterial({
      color: '#D48324',
      roughness: 0.2,
      clearcoat: 0.85,
    })
    const cube1 = new THREE.Mesh(cubeGeo, cubeMat)
    cube1.position.set(-1.14, 0.42, 0.32)
    cube1.rotation.set(0.5, 0.6, 0.3)
    cupGroup.add(cube1)

    const cube2 = new THREE.Mesh(cubeGeo, cubeMat)
    cube2.position.set(1.06, -0.88, 0.46)
    cube2.rotation.set(-0.4, 0.35, 0.6)
    cupGroup.add(cube2)

    // Drag & Inertia State
    let dragging = false
    let prevX = 0
    let prevY = 0
    let targetRotY = -0.2
    let targetRotX = 0.08
    let currentRotY = -0.2
    let currentRotX = 0.08
    let velY = 0
    let isInView = true
    let isTabVisible = !document.hidden

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    function onPointerDown(e: PointerEvent) {
      dragging = true
      setIsDragging(true)
      prevX = e.clientX
      prevY = e.clientY
      velY = 0
      renderer.domElement.setPointerCapture(e.pointerId)
    }

    function onPointerMove(e: PointerEvent) {
      if (!dragging) return
      const dx = e.clientX - prevX
      const dy = e.clientY - prevY
      prevX = e.clientX
      prevY = e.clientY
      velY = dx * 0.012
      targetRotY += dx * 0.012
      targetRotX = Math.max(-0.42, Math.min(0.48, targetRotX + dy * 0.008))
    }

    function onPointerUp(e: PointerEvent) {
      dragging = false
      setIsDragging(false)
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId)
      }
    }

    const dom = renderer.domElement
    dom.style.touchAction = 'pan-y'
    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('pointercancel', onPointerUp)

    let lastW = width
    let lastH = height
    let resizeRaf = 0
    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      const w = Math.round(rect?.width || container.clientWidth || 360)
      const h = Math.round(rect?.height || container.clientHeight || 420)
      if (w === lastW && h === lastH) return
      lastW = w
      lastH = h
      window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h, false)
      })
    })
    resizeObserver.observe(container)

    // Auto-pause WebGL loop when scrolled off-screen or tab hidden (0% idle GPU!)
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true
        if (isInView && isTabVisible && rafId === 0) {
          clock.getDelta()
          animate()
        }
      },
      { threshold: 0.05 }
    )
    intersectionObserver.observe(container)

    function onVisibilityChange() {
      isTabVisible = !document.hidden
      if (isInView && isTabVisible && rafId === 0) {
        clock.getDelta()
        animate()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    let rafId = 0
    const clock = new THREE.Clock()

    function animate() {
      if (!isInView || !isTabVisible) {
        rafId = 0
        return
      }
      rafId = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      if (!dragging) {
        if (!reducedMotion) {
          targetRotY += 0.004 + velY + spinBoostRef.current
          velY *= 0.94
          spinBoostRef.current *= 0.88
          const bounce = bounceEnergyRef.current
          bounceEnergyRef.current *= 0.89
          const scaleBump = 1 + Math.sin(bounce * Math.PI) * 0.085
          cupGroup.scale.set(
            scaleBump,
            1 + Math.sin(bounce * Math.PI) * 0.11,
            scaleBump,
          )
          cupGroup.position.y = Math.sin(elapsed * 1.8) * 0.11 + bounce * 0.22
          cupGroup.rotation.z = -0.11 + Math.sin(elapsed * 1.05) * 0.032 + bounce * 0.08
        } else {
          targetRotY += velY
          velY *= 0.9
        }
      }

      currentRotY += (targetRotY - currentRotY) * 0.12
      currentRotX += (targetRotX - currentRotX) * 0.12
      cupGroup.rotation.y = currentRotY
      cupGroup.rotation.x = currentRotX

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.cancelAnimationFrame(resizeRaf)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      textureCacheRef.current.forEach((tex) => tex.dispose())
      textureCacheRef.current.clear()
      pmrem.dispose()
      envTex.dispose()
      renderer.dispose()
      liquidGeo.dispose()
      liquidMat.dispose()
      cupGeo.dispose()
      plasticMat.dispose()
      emblemGeo.dispose()
      emblemMat.dispose()
      dropGeo.dispose()
      dropMat.dispose()
      cushionGeo.dispose()
      whipGeo.dispose()
      whipMat.dispose()
      drizzleGeos.forEach((g) => g.dispose())
      drizzleMat.dispose()
      foamGeo.dispose()
      foamMat.dispose()
      domeGeo.dispose()
      strawGeo.dispose()
      strawMat.dispose()
      beanGeo.dispose()
      beanMat.dispose()
      cubeGeo.dispose()
      cubeMat.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="hero-cup-card cup-swap-in">
        <img
          src={fallbackImage}
          alt={drinkName}
          width={340}
          height={453}
          fetchPriority="high"
          className="hero-cup-img"
        />
        <div className="hero-cup-banner">
          <p className="hero-cup-banner-title">{drinkName}</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`hero-3d-stage${isDragging ? ' is-dragging' : ''}${compact ? ' is-compact' : ''}`}
      aria-label={`Interactive 3D ${drinkName} cup. Drag to rotate 360 degrees.`}
    >
      {!compact && <div className="hero-3d-backdrop-disc" aria-hidden="true" />}
      <div ref={mountRef} className="hero-3d-canvas" />
      {!compact && <div className="hero-3d-shadow" aria-hidden="true" />}
      {!compact && (
        <span className="hero-3d-hint">Drag to spin 3D · {drinkName}</span>
      )}
    </div>
  )
}
