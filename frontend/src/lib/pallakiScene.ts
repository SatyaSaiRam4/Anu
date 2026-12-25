import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * A 3D traditional pallaki (palanquin) carried by four bearers.
 * Built from primitives with physically based materials: polished gold,
 * maroon velvet with sheen, silk curtains, marigold garlands. The bearers walk
 * with a proper gait and the procession crosses the band diagonally, casting
 * soft shadows on the ground.
 */

const M = {
  gold: () => new THREE.MeshStandardMaterial({ color: 0xd9a74a, metalness: 1, roughness: 0.26 }),
  darkGold: () => new THREE.MeshStandardMaterial({ color: 0xa8741f, metalness: 1, roughness: 0.38 }),
  velvet: () => new THREE.MeshPhysicalMaterial({ color: 0x5a0a1a, roughness: 0.82, sheen: 0.55, sheenColor: new THREE.Color(0xb8405c), sheenRoughness: 0.5 }),
  silk: () => new THREE.MeshPhysicalMaterial({ color: 0xb0164e, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color(0xf08ab0), side: THREE.DoubleSide }),
  wood: () => new THREE.MeshStandardMaterial({ color: 0x4a1f10, roughness: 0.55 }),
  skin: () => new THREE.MeshStandardMaterial({ color: 0x8a5532, roughness: 0.62 }),
  cloth: () => new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.92 }),
  saffron: () => new THREE.MeshStandardMaterial({ color: 0xe8740c, roughness: 0.7 }),
  red: () => new THREE.MeshStandardMaterial({ color: 0xb3123c, roughness: 0.7 }),
  marigold: () => new THREE.MeshStandardMaterial({ color: 0xf28a0c, roughness: 0.8 }),
  marigoldY: () => new THREE.MeshStandardMaterial({ color: 0xf7b916, roughness: 0.8 }),
  leaf: () => new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.7 }),
}

function shadowed<T extends THREE.Object3D>(o: T): T {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true
      c.receiveShadow = true
    }
  })
  return o
}

function rot<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T {
  o.rotation.set(x, y, z)
  return o
}

function mesh(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  return o
}

/* ---------------- palanquin ---------------- */

const POLE_Y = 1.5

function garland(from: THREE.Vector3, to: THREE.Vector3, sag: number, n: number, mats: THREE.Material[]) {
  const g = new THREE.Group()
  const geo = new THREE.IcosahedronGeometry(0.048, 1)
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const p = from.clone().lerp(to, t)
    p.y -= Math.sin(Math.PI * t) * sag
    g.add(mesh(geo, mats[i % mats.length], p.x, p.y, p.z))
  }
  return g
}

function archShape(w: number, h: number, archH: number) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(w / 2, h - archH)
  s.quadraticCurveTo(w / 2, h, 0, h)
  s.quadraticCurveTo(-w / 2, h, -w / 2, h - archH)
  s.closePath()
  return s
}

function buildPallaki() {
  const gold = M.gold()
  const darkGold = M.darkGold()
  const velvet = M.velvet()
  const silk = M.silk()
  const wood = M.wood()
  const g = new THREE.Group()

  const W = 1.7 // along the pole
  const D = 1.0 // depth
  const BASE = 0.42
  const TOP = 1.42

  // base platform and carved skirt
  g.add(mesh(new THREE.BoxGeometry(W + 0.24, 0.09, D + 0.2), gold, 0, BASE, 0))
  g.add(mesh(new THREE.BoxGeometry(W + 0.1, 0.14, D + 0.08), wood, 0, BASE - 0.11, 0))
  // little feet
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.06, 16, 12), gold, sx * (W / 2), BASE - 0.2, sz * (D / 2 - 0.04)))

  // cabin walls: velvet with an arched window on each long side
  const wallH = TOP - BASE - 0.05
  const sideShape = new THREE.Shape()
  sideShape.moveTo(-W / 2, 0)
  sideShape.lineTo(W / 2, 0)
  sideShape.lineTo(W / 2, wallH)
  sideShape.lineTo(-W / 2, wallH)
  sideShape.closePath()
  const holePath = new THREE.Path(archShape(0.95, 0.78, 0.3).getPoints(24).map((p) => new THREE.Vector2(p.x, p.y + 0.12)))
  sideShape.holes.push(holePath)
  const sideGeo = new THREE.ExtrudeGeometry(sideShape, { depth: 0.04, bevelEnabled: false })
  for (const sz of [-1, 1]) {
    const wall = mesh(sideGeo, velvet, 0, BASE + 0.04, sz * (D / 2) - (sz > 0 ? 0.04 : 0))
    g.add(wall)
    // gold arch moulding
    const archPts = archShape(0.95, 0.78, 0.3).getPoints(48).map((p) => new THREE.Vector3(p.x, p.y + 0.12 + BASE + 0.04, sz * (D / 2 + 0.01)))
    const curve = new THREE.CatmullRomCurve3(archPts, true)
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.022, 8, true), gold))
    // silk curtains, gathered in folds and tied back
    for (const side of [-1, 1]) {
      const cg = new THREE.PlaneGeometry(0.34, 0.72, 14, 10)
      const pos = cg.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        const pinch = 1 - Math.max(0, -y) * 0.9 // gather toward the tie
        pos.setX(i, x * (0.55 + 0.45 * pinch) + side * (1 - pinch) * 0.06)
        pos.setZ(i, Math.sin(x * 38) * 0.018)
      }
      cg.computeVertexNormals()
      const c = mesh(cg, silk, side * 0.3, BASE + 0.55, sz * (D / 2 - 0.015))
      g.add(c)
    }
    // inner dark so the window reads as a cabin
    g.add(mesh(new THREE.PlaneGeometry(0.95, 0.8), new THREE.MeshStandardMaterial({ color: 0x2a0710, roughness: 1 }), 0, BASE + 0.5, sz * 0.18))
  }
  // end walls
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.04, wallH, D), velvet, sx * (W / 2 - 0.02), BASE + 0.04 + wallH / 2, 0))
  // gold corner posts with bulbs
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, wallH + 0.1, 16), gold, sx * (W / 2 + 0.02), BASE + wallH / 2 + 0.04, sz * (D / 2 + 0.02)))
      g.add(mesh(new THREE.SphereGeometry(0.055, 16, 12), gold, sx * (W / 2 + 0.02), BASE + 0.1, sz * (D / 2 + 0.02)))
    }
  // top cornice
  g.add(mesh(new THREE.BoxGeometry(W + 0.3, 0.08, D + 0.28), gold, 0, TOP, 0))
  g.add(mesh(new THREE.BoxGeometry(W + 0.2, 0.05, D + 0.18), darkGold, 0, TOP - 0.07, 0))

  // domed canopy with gold bands and a kalasam
  const dome = mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), velvet, 0, TOP + 0.04, 0)
  dome.scale.set((W + 0.22) / 2, 0.62, (D + 0.2) / 2)
  g.add(dome)
  for (const [h, k] of [
    [0.0, 1.0],
    [0.3, 0.84],
    [0.5, 0.6],
  ] as const) {
    const ring = mesh(new THREE.TorusGeometry(1, 0.018, 8, 64), gold, 0, TOP + 0.05 + h * 0.62, 0)
    ring.rotation.x = Math.PI / 2
    ring.scale.set(((W + 0.22) / 2) * k, ((D + 0.2) / 2) * k, 1)
    g.add(ring)
  }
  // ribs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const pts: THREE.Vector3[] = []
    for (let j = 0; j <= 16; j++) {
      const t = (j / 16) * (Math.PI / 2)
      pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(t) * ((W + 0.24) / 2), TOP + 0.04 + Math.sin(t) * 0.63, Math.sin(a) * Math.cos(t) * ((D + 0.22) / 2)))
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 6), gold))
  }
  const kal = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.09, 0.02],
      [0.11, 0.08],
      [0.06, 0.14],
      [0.05, 0.18],
      [0.08, 0.22],
      [0.04, 0.3],
      [0.015, 0.4],
      [0, 0.44],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    32,
  )
  g.add(mesh(kal, gold, 0, TOP + 0.64, 0))

  // scalloped fringe and tassels around the canopy
  const tasselGeo = new THREE.ConeGeometry(0.025, 0.1, 10)
  const beadGeo = new THREE.SphereGeometry(0.022, 10, 8)
  const red = M.red()
  const n = 30
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const x = Math.cos(a) * ((W + 0.3) / 2)
    const z = Math.sin(a) * ((D + 0.28) / 2)
    const t = mesh(tasselGeo, i % 2 ? gold : red, x, TOP - 0.12, z)
    t.rotation.x = Math.PI
    g.add(t)
    g.add(mesh(beadGeo, gold, x, TOP - 0.05, z))
  }

  // marigold garlands draped on both long sides + strands at the corners
  const mari = [M.marigold(), M.marigoldY()]
  for (const sz of [-1, 1]) {
    g.add(garland(new THREE.Vector3(-W / 2, TOP - 0.12, sz * (D / 2 + 0.06)), new THREE.Vector3(W / 2, TOP - 0.12, sz * (D / 2 + 0.06)), 0.32, 30, mari))
    for (const sx of [-1, 1]) g.add(garland(new THREE.Vector3(sx * (W / 2 + 0.06), TOP - 0.1, sz * (D / 2 + 0.06)), new THREE.Vector3(sx * (W / 2 + 0.06), BASE + 0.25, sz * (D / 2 + 0.06)), 0, 12, mari))
  }

  // the carrying pole with curled makara ends
  const pole = mesh(new THREE.CylinderGeometry(0.055, 0.055, 7.0, 20), wood, 0, POLE_Y, 0)
  pole.rotation.z = Math.PI / 2
  g.add(pole)
  for (const sx of [-1, 1]) {
    for (const x of [1.05, 1.7, 2.4]) g.add(rot(mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.06, 20), gold, sx * x, POLE_Y, 0), 0, 0, Math.PI / 2))
    const curl = mesh(new THREE.TorusGeometry(0.15, 0.045, 12, 32, Math.PI * 1.4), gold, sx * 3.5, POLE_Y + 0.15, 0)
    curl.rotation.set(0, sx > 0 ? 0 : Math.PI, -Math.PI / 2)
    g.add(curl)
    g.add(mesh(new THREE.SphereGeometry(0.06, 16, 12), gold, sx * 3.62, POLE_Y + 0.29, 0))
  }

  return shadowed(g)
}

/* ---------------- bearers ---------------- */

interface Bearer {
  root: THREE.Group
  body: THREE.Group
  legs: { hip: THREE.Group; knee: THREE.Group }[]
  arm: THREE.Group
  phase: number
}

function limb(r: number, len: number, m: THREE.Material) {
  const o = mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m, 0, -len / 2, 0)
  return o
}

function buildBearer(turban: THREE.Material, phase: number, side: number): Bearer {
  const skin = M.skin()
  const cloth = M.cloth()
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)

  const legs: Bearer['legs'] = []
  for (const sz of [-1, 1]) {
    const hip = new THREE.Group()
    hip.position.set(0, 0.9, sz * 0.09)
    const thigh = limb(0.068, 0.34, skin)
    hip.add(thigh)
    const knee = new THREE.Group()
    knee.position.y = -0.44
    knee.add(limb(0.055, 0.34, skin))
    const foot = mesh(new THREE.BoxGeometry(0.2, 0.05, 0.08), skin, 0.05, -0.46, 0)
    knee.add(foot)
    hip.add(knee)
    body.add(hip)
    legs.push({ hip, knee })
  }
  // dhoti (pancha) wrapped to the knee, with a coloured border
  const dhoti = mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.5, 24, 1, true), cloth, 0, 0.72, 0)
  ;(dhoti.material as THREE.Material).side = THREE.DoubleSide
  body.add(dhoti)
  body.add(rot(mesh(new THREE.TorusGeometry(0.215, 0.012, 6, 32), M.red(), 0, 0.48, 0), Math.PI / 2, 0, 0))
  body.add(rot(mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 32), cloth, 0, 0.97, 0), Math.PI / 2, 0, 0))
  // torso
  const torso = mesh(new THREE.CapsuleGeometry(0.15, 0.3, 8, 18), skin, 0, 1.2, 0)
  torso.scale.set(1, 1, 0.78)
  body.add(torso)
  // angavastram across the chest
  const sash = mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 40), M.saffron(), 0, 1.22, 0)
  sash.rotation.set(Math.PI / 2, 0.75, 0)
  sash.scale.set(0.8, 1, 1)
  body.add(sash)
  // neck + head + turban
  body.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 12), skin, 0, 1.42, 0))
  const head = mesh(new THREE.SphereGeometry(0.105, 24, 18), skin, 0.01, 1.56, 0)
  head.scale.set(0.95, 1.08, 0.9)
  body.add(head)
  const tb = mesh(new THREE.TorusGeometry(0.085, 0.045, 12, 28), turban, 0, 1.64, 0)
  tb.rotation.x = Math.PI / 2
  body.add(tb)
  body.add(mesh(new THREE.SphereGeometry(0.08, 18, 12), turban, 0, 1.67, 0))
  // mustache
  body.add(rot(mesh(new THREE.CapsuleGeometry(0.008, 0.05, 4, 8), new THREE.MeshStandardMaterial({ color: 0x1a0d06 }), 0.1, 1.53, 0), Math.PI / 2, 0, 0))

  // raised arm steadying the pole, and the free arm that swings
  const up = new THREE.Group()
  up.position.set(0, 1.36, side * 0.12)
  up.add(limb(0.045, 0.26, skin))
  up.rotation.set(0, 0, 2.2)
  body.add(up)
  const arm = new THREE.Group()
  arm.position.set(0, 1.36, -side * 0.17)
  arm.add(limb(0.045, 0.5, skin))
  body.add(arm)

  shadowed(root)
  return { root, body, legs, arm, phase }
}

/* ---------------- scene ---------------- */

export interface PallakiScene {
  dispose: () => void
  setRunning: (on: boolean) => void
}

export function createPallakiScene(host: HTMLElement, opts: { still?: boolean } = {}): PallakiScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  renderer.domElement.style.display = 'block'
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200)

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0xb88a52, 0.9))
  const sun = new THREE.DirectionalLight(0xffe0b0, 2.4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -5
  sun.shadow.camera.right = 5
  sun.shadow.camera.top = 4
  sun.shadow.camera.bottom = -2
  sun.shadow.radius = 4
  sun.shadow.bias = -0.0005
  scene.add(sun)
  scene.add(sun.target)

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.ShadowMaterial({ opacity: 0.22 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // the procession: palanquin + two bearers at each end
  const proc = new THREE.Group()
  const pallaki = buildPallaki()
  proc.add(pallaki)
  const saffron = M.saffron()
  const red = M.red()
  const bearers: Bearer[] = [
    [-2.45, -0.14, red, 0],
    [-3.05, 0.14, saffron, Math.PI],
    [2.45, -0.14, saffron, 0],
    [3.05, 0.14, red, Math.PI],
  ].map(([x, z, mat, ph]) => {
    const b = buildBearer(mat as THREE.Material, ph as number, (z as number) < 0 ? 1 : -1)
    b.root.position.set(x as number, 0, z as number)
    proc.add(b.root)
    return b
  })
  scene.add(proc)

  // walk diagonally toward the viewer's right so the 3D form reads
  const dir = new THREE.Vector3(1, 0, -0.22).normalize()
  proc.rotation.y = -Math.atan2(dir.z, dir.x)

  let span = 20
  const fit = () => {
    const w = host.clientWidth || 1
    const h = host.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // keep the whole procession height in frame; width follows the band
    const visibleH = 3.5
    const dist = visibleH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    camera.position.set(0, 1.2 + dist * 0.14, dist)
    camera.lookAt(0, 0.95, 0)
    camera.updateProjectionMatrix()
    span = visibleH * camera.aspect + 9
  }
  fit()
  const ro = new ResizeObserver(fit)
  ro.observe(host)

  const clock = new THREE.Clock()
  let s = 0 // distance walked
  const speed = 0.85
  let running = false
  let raf = 0

  const pose = (t: number) => {
    const w = 5.2 // stride frequency
    for (const b of bearers) {
      const p = t * w + b.phase
      b.legs.forEach((l, i) => {
        const q = p + i * Math.PI
        l.hip.rotation.z = Math.sin(q) * 0.42
        l.knee.rotation.z = -Math.max(0, Math.sin(q - 1.3)) * 0.75
      })
      b.arm.rotation.z = -Math.sin(p) * 0.35
      b.body.position.y = Math.abs(Math.cos(p)) * 0.035 - 0.02
    }
    pallaki.position.y = Math.abs(Math.cos(t * w)) * 0.03 - 0.02
    pallaki.rotation.x = Math.sin(t * w * 0.5) * 0.012
    // position along the road, looping across the band
    const x = ((s + span / 2) % span) - span / 2
    proc.position.copy(dir.clone().multiplyScalar(x))
    sun.position.set(proc.position.x + 3, 7, proc.position.z + 5)
    sun.target.position.copy(proc.position)
  }

  const frame = () => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(clock.getDelta(), 0.05)
    s += dt * speed
    pose(clock.elapsedTime)
    renderer.render(scene, camera)
  }

  const setRunning = (on: boolean) => {
    if (opts.still || on === running) return
    running = on
    if (on) {
      clock.getDelta()
      frame()
    } else cancelAnimationFrame(raf)
  }

  // start a little left of centre so it is visible straight away
  s = -1.5
  pose(0.3)
  renderer.render(scene, camera)
  if (opts.still) {
    s = 0
    pose(0.3)
    renderer.render(scene, camera)
  }

  return {
    setRunning,
    dispose: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) {
          m.geometry.dispose()
          const mats = Array.isArray(m.material) ? m.material : [m.material]
          mats.forEach((x) => x.dispose())
        }
      })
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
