import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Sparkles } from '@react-three/drei'
import { useZellige } from './useZellige'

// ---------- helpers ----------
function rng(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)]

function canvasTexture(size, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d'), size)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// ---------- textures مرسومة بالكود ----------
const drawTile = (ctx, s) => {
  ctx.fillStyle = '#efe6d3'
  ctx.fillRect(0, 0, s, s)
  ctx.strokeStyle = '#cdbf9f'
  ctx.lineWidth = 3
  ctx.strokeRect(0, 0, s, s)
  const diamond = (r, col) => {
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.moveTo(s / 2, s / 2 - r)
    ctx.lineTo(s / 2 + r, s / 2)
    ctx.lineTo(s / 2, s / 2 + r)
    ctx.lineTo(s / 2 - r, s / 2)
    ctx.closePath()
    ctx.fill()
  }
  diamond(50, '#2f7d68')
  diamond(34, '#efe6d3')
  diamond(18, '#b4532f')
}

const drawPlaster = (ctx, s) => {
  const r = rng(4)
  ctx.fillStyle = '#f1e9d6'
  ctx.fillRect(0, 0, s, s)
  for (let i = 0; i < 1400; i++) {
    const a = 0.03 + r() * 0.05
    ctx.fillStyle = r() < 0.5 ? `rgba(150,125,90,${a})` : `rgba(255,255,255,${a * 1.5})`
    ctx.fillRect(r() * s, r() * s, 2 + r() * 8, 2 + r() * 8)
  }
}

// جبس منحوت (شبكة معينات)
const drawGebs = (ctx, s) => {
  ctx.fillStyle = '#eee2c8'
  ctx.fillRect(0, 0, s, s)
  ctx.strokeStyle = '#b79f74'
  ctx.lineWidth = 3
  for (let i = -s; i <= s * 2; i += s / 2) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + s, s)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(i, s)
    ctx.lineTo(i + s, 0)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(110,85,50,0.45)'
  for (let a = -s; a <= 2 * s; a += s / 2)
    for (let b = -s; b <= 2 * s; b += s / 2) {
      const x = (a + b + s) / 2
      const y = (b + s - a) / 2
      if (x >= 0 && x <= s && y >= 0 && y <= s) {
        ctx.beginPath()
        ctx.arc(x, y, 6, 0, Math.PI * 2)
        ctx.fill()
      }
    }
}

// قرميد أخضر
const drawRoof = (ctx, s) => {
  const r = rng(8)
  const cols = ['#2d7a63', '#34896f', '#27705b', '#3b9479']
  for (let row = 0; row < 8; row++) {
    const off = row % 2 ? 8 : 0
    for (let x = -16 + off; x < s; x += 16) {
      ctx.fillStyle = pick(r, cols)
      ctx.fillRect(x + 1, row * 8 + 1, 14, 6)
      ctx.fillStyle = '#1d5444'
      ctx.fillRect(x + 1, row * 8 + 7, 14, 1)
    }
  }
}

// زربية
const drawKilim = (ctx, s) => {
  ctx.fillStyle = '#9a2a1f'
  ctx.fillRect(0, 0, s, s)
  ctx.fillStyle = '#f3e2c0'
  ctx.fillRect(0, 0, s, 14)
  ctx.fillRect(0, s - 14, s, 14)
  ctx.fillRect(0, 0, 14, s)
  ctx.fillRect(s - 14, 0, 14, s)
  ctx.fillStyle = '#1f3a5f'
  ctx.fillRect(22, 22, s - 44, s - 44)
  const d = (r, col) => {
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.moveTo(s / 2, s / 2 - r)
    ctx.lineTo(s / 2 + r, s / 2)
    ctx.lineTo(s / 2, s / 2 + r)
    ctx.lineTo(s / 2 - r, s / 2)
    ctx.closePath()
    ctx.fill()
  }
  d(90, '#d9822b')
  d(62, '#9a2a1f')
  d(30, '#f3e2c0')
}

// ---------- أصص النباتات ----------
const GREENS = ['#2f6b2a', '#3d7f33', '#4f9a3c', '#27591f']
const PINKS = ['#d6336c', '#e64980', '#f06595']
const PIER = [-7.2, -2.4, 2.4, 7.2]
// [x, z, نوع]: 0 = سرخس، 1 = بوغنفيليا
const POTS = [
  ...PIER.flatMap((z, i) => [
    [-11, z, i % 2],
    [11, z, (i + 1) % 2],
  ]),
  ...PIER.map((x, i) => [x, 11, i % 2]),
]

// الحواجز: النافورة + الأصص
export const OBSTACLES = [
  { x: 0, z: 0, r: 4.2 },
  ...POTS.map(([x, z]) => ({ x, z, r: 0.85 })),
]

function Plant({ position, kind, seed }) {
  const blobs = useMemo(() => {
    const r = rng(seed * 13)
    return Array.from({ length: 7 }, (_, i) => ({
      p: [(r() - 0.5) * 0.7, 0.95 + r() * 0.6, (r() - 0.5) * 0.7],
      s: 0.36 + r() * 0.22,
      c: i < 3 || !kind ? pick(r, GREENS) : pick(r, PINKS),
    }))
  }, [seed, kind])

  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.34, 0.8, 16]} />
        <meshStandardMaterial color="#b4643c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.04, 16]} />
        <meshStandardMaterial color="#3b2a1d" roughness={1} />
      </mesh>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p} castShadow>
          <icosahedronGeometry args={[b.s, 2]} />
          <meshStandardMaterial color={b.c} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

// ---------- الأرضية ----------
function Floor() {
  const tile = useMemo(() => canvasTexture(128, drawTile, 20, 20), [])
  const hz = useZellige(8, 0.36)
  const vz = useZellige(0.53, 5.3)
  const ring = useZellige(3, 3)
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30.6, 30.6]} />
        <meshStandardMaterial map={tile} roughness={0.4} />
      </mesh>

      {/* إطار زليج حوالين الصحن */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -11.2]} receiveShadow>
        <planeGeometry args={[23.2, 1.6]} />
        <meshStandardMaterial map={hz} roughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 11.2]} receiveShadow>
        <planeGeometry args={[23.2, 1.6]} />
        <meshStandardMaterial map={hz} roughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-11.2, 0.02, 0]} receiveShadow>
        <planeGeometry args={[1.6, 23.2]} />
        <meshStandardMaterial map={vz} roughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[11.2, 0.02, 0]} receiveShadow>
        <planeGeometry args={[1.6, 23.2]} />
        <meshStandardMaterial map={vz} roughness={0.35} />
      </mesh>

      {/* حلقة زليج مثمنة حوالين النافورة */}
      <mesh position={[0, 0.03, 0]} rotation-y={Math.PI / 8} receiveShadow>
        <cylinderGeometry args={[5.2, 5.2, 0.04, 8]} />
        <meshStandardMaterial attach="material-0" color="#efe6d3" />
        <meshStandardMaterial attach="material-1" map={ring} roughness={0.35} />
        <meshStandardMaterial attach="material-2" color="#efe6d3" />
      </mesh>
    </>
  )
}

// ---------- الأسوار الخارجية ----------
function Walls() {
  const plaster = useMemo(() => canvasTexture(128, drawPlaster, 8, 3), [])
  const walls = [
    { pos: [0, 5.25, -12.3], size: [30.6, 10.5, 0.6] },
    { pos: [0, 5.25, 15], size: [30.6, 10.5, 0.6] },
    { pos: [-15, 5.25, 1.35], size: [0.6, 10.5, 27.9] },
    { pos: [15, 5.25, 1.35], size: [0.6, 10.5, 27.9] },
  ]
  return walls.map((w, i) => (
    <mesh key={i} position={w.pos} castShadow receiveShadow>
      <boxGeometry args={w.size} />
      <meshStandardMaterial map={plaster} roughness={0.95} />
    </mesh>
  ))
}

// زليج أسفل الجدران (dado)
function Dado() {
  const zl = useZellige(20, 0.89)
  const items = [
    { pos: [0, 0.8, -11.96], size: [24, 1.6, 0.08] },
    { pos: [0, 0.8, 14.66], size: [29.4, 1.6, 0.08] },
    { pos: [14.66, 0.8, 1.35], size: [0.08, 1.6, 26.7] },
    { pos: [-14.66, 0.8, 1.35], size: [0.08, 1.6, 26.7] },
  ]
  return items.map((w, i) => (
    <mesh key={i} position={w.pos} receiveShadow>
      <boxGeometry args={w.size} />
      <meshStandardMaterial map={zl} roughness={0.35} />
    </mesh>
  ))
}

// جبس منحوت فوق الأبواب
function GebsBand() {
  const gebs = useMemo(() => canvasTexture(128, drawGebs, 20, 1), [])
  return (
    <mesh position={[0, 5.9, -11.95]} receiveShadow>
      <boxGeometry args={[24, 1.2, 0.1]} />
      <meshStandardMaterial map={gebs} roughness={0.9} />
    </mesh>
  )
}

// نوافذ خشبية فالطابق العلوي
function Windows() {
  const wins = useMemo(() => {
    const out = []
    ;[-9.6, -4.8, 0, 4.8, 9.6].forEach((b) => {
      out.push({ p: [b, 8.4, -11.93], s: [1.5, 2.3, 0.12] })
      out.push({ p: [b, 8.4, 14.63], s: [1.5, 2.3, 0.12] })
      out.push({ p: [14.63, 8.4, b], s: [0.12, 2.3, 1.5] })
      out.push({ p: [-14.63, 8.4, b], s: [0.12, 2.3, 1.5] })
    })
    return out
  }, [])
  return wins.map((w, i) => {
    const ns = w.s[0] > w.s[2]
    return (
      <group key={i} position={w.p}>
        <mesh>
          <boxGeometry args={w.s} />
          <meshStandardMaterial color="#4a2f1d" roughness={0.7} />
        </mesh>
        <mesh>
          <boxGeometry args={ns ? [1.1, 1.9, 0.16] : [0.16, 1.9, 1.1]} />
          <meshStandardMaterial color="#17110c" roughness={0.4} />
        </mesh>
      </group>
    )
  })
}

// سقيفة بقرميد أخضر فوق الأسوار
function Eaves() {
  const tilesH = useMemo(() => canvasTexture(64, drawRoof, 15, 0.45), [])
  const tilesV = useMemo(() => canvasTexture(64, drawRoof, 14, 0.45), [])
  const items = [
    { pos: [0, 10.05, -11.2], size: [30.6, 0.9, 1.6], face: 4, tex: tilesH },
    { pos: [0, 10.05, 13.9], size: [30.6, 0.9, 1.6], face: 5, tex: tilesH },
    { pos: [-13.9, 10.05, 1.35], size: [1.6, 0.9, 27.9], face: 0, tex: tilesV },
    { pos: [13.9, 10.05, 1.35], size: [1.6, 0.9, 27.9], face: 1, tex: tilesV },
  ]
  return items.map((w, i) => (
    <mesh key={i} position={w.pos} castShadow receiveShadow>
      <boxGeometry args={w.size} />
      {[0, 1, 2, 3, 4, 5].map((m) => (
        <meshStandardMaterial
          key={m}
          attach={`material-${m}`}
          color={m === w.face ? '#ffffff' : '#4a2f1d'}
          map={m === w.face ? w.tex : null}
          roughness={0.5}
        />
      ))}
    </mesh>
  ))
}

// ---------- الأروقة (أقواس) ----------
function buildArcadeGeometry() {
  const len = 24
  const h = 5.2
  const pitch = 4.8
  const r = 1.5
  const spring = 3.1
  const s = new THREE.Shape()
  s.moveTo(-len / 2, -0.3)
  s.lineTo(len / 2, -0.3)
  s.lineTo(len / 2, h)
  s.lineTo(-len / 2, h)
  s.lineTo(-len / 2, -0.3)
  for (let k = 0; k < 5; k++) {
    const cx = -len / 2 + pitch * (k + 0.5)
    const hole = new THREE.Path()
    hole.moveTo(cx - r, 0)
    hole.lineTo(cx + r, 0)
    hole.lineTo(cx + r, spring)
    hole.absarc(cx, spring, r, 0, Math.PI, false)
    hole.lineTo(cx - r, 0)
    s.holes.push(hole)
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 24 })
}

function Lantern({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.6, 6]} />
        <meshStandardMaterial color="#3f3f46" />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <coneGeometry args={[0.28, 0.3, 8]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.26, 0.18, 0.62, 8]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2.2} />
      </mesh>
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[0.1, 0.03, 0.14, 8]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
    </group>
  )
}

function Balusters() {
  const ref = useRef()
  const xs = useMemo(() => {
    const a = []
    for (let x = -11.8; x <= 11.81; x += 0.4) a.push(x)
    return a
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    xs.forEach((x, i) => {
      m.setPosition(x, 5.75, 0.25)
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [xs])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, xs.length]} castShadow>
      <boxGeometry args={[0.07, 1.1, 0.07]} />
      <meshStandardMaterial color="#4a2f1d" roughness={0.7} />
    </instancedMesh>
  )
}

const PIERS = [-12, -7.2, -2.4, 2.4, 7.2, 12]
const BAYS = [-9.6, -4.8, 0, 4.8, 9.6]

function ArcadeSide({ position, rotationY }) {
  const plaster = useMemo(() => canvasTexture(128, drawPlaster, 0.3, 0.3), [])
  const geo = useMemo(buildArcadeGeometry, [])
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={plaster} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>

      {/* أعمدة ملصقة بالدعامات */}
      {PIERS.map((x) => (
        <group key={x} position={[x, 0, -0.18]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.6, 0.24, 0.6]} />
            <meshStandardMaterial color="#e4d6b8" />
          </mesh>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.24, 3.2, 16]} />
            <meshStandardMaterial color="#efe4cb" roughness={0.8} />
          </mesh>
          <mesh position={[0, 3.5, 0]} castShadow>
            <boxGeometry args={[0.55, 0.3, 0.55]} />
            <meshStandardMaterial color="#d9c9a4" />
          </mesh>
        </group>
      ))}

      {/* سقف الرواق = أرضية الشرفة العليا (خشب) */}
      <mesh position={[0, 5.025, 1.35]} castShadow receiveShadow>
        <boxGeometry args={[24.6, 0.25, 2.7]} />
        <meshStandardMaterial color="#4a2f1d" roughness={0.8} />
      </mesh>

      {/* حاجز خشبي منحوت فالشرفة */}
      <mesh position={[0, 6.35, 0.25]} castShadow>
        <boxGeometry args={[24, 0.1, 0.18]} />
        <meshStandardMaterial color="#4a2f1d" roughness={0.7} />
      </mesh>
      <mesh position={[0, 5.3, 0.25]} castShadow>
        <boxGeometry args={[24, 0.1, 0.18]} />
        <meshStandardMaterial color="#4a2f1d" roughness={0.7} />
      </mesh>
      {PIERS.map((x) => (
        <mesh key={x} position={[x, 5.8, 0.25]} castShadow>
          <boxGeometry args={[0.22, 1.2, 0.22]} />
          <meshStandardMaterial color="#3b2415" roughness={0.7} />
        </mesh>
      ))}
      <Balusters />

      {/* فوانيس معلقة فالرواق */}
      {BAYS.map((x) => (
        <Lantern key={x} position={[x, 3.7, 1.3]} />
      ))}
    </group>
  )
}

// ---------- النافورة المثمنة ----------
function Fountain() {
  const stone = '#e2cfa4'
  const zl = useZellige(14, 0.5)
  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow rotation-y={Math.PI / 8}>
        <cylinderGeometry args={[3.9, 4.0, 0.9, 8]} />
        <meshStandardMaterial attach="material-0" map={zl} roughness={0.35} />
        <meshStandardMaterial attach="material-1" color={stone} />
        <meshStandardMaterial attach="material-2" color={stone} />
      </mesh>
      <mesh position={[0, 0.8, 0]} rotation-y={Math.PI / 8}>
        <cylinderGeometry args={[3.5, 3.5, 0.06, 8]} />
        <meshStandardMaterial color="#3fa7a0" roughness={0.05} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.55, 1.2, 8]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow>
        <cylinderGeometry args={[1.1, 0.45, 0.4, 16]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.05, 16]} />
        <meshStandardMaterial color="#3fa7a0" roughness={0.05} />
      </mesh>
      <mesh position={[0, 2.7, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.9, 8]} />
        <meshStandardMaterial color="#9fe3f0" roughness={0.05} transparent opacity={0.7} />
      </mesh>
    </group>
  )
}

// ---------- زرابي وكنبات ----------
function Rugs() {
  const kilim = useMemo(() => canvasTexture(256, drawKilim), [])
  const rugs = [
    { p: [0, 0.035, 8.4], s: [7, 3.4] },
    { p: [-8.3, 0.035, 0], s: [6, 3.4] },
    { p: [8.3, 0.035, 0], s: [6, 3.4] },
  ]
  return rugs.map((r, i) => (
    <mesh key={i} rotation-x={-Math.PI / 2} position={r.p} receiveShadow>
      <planeGeometry args={r.s} />
      <meshStandardMaterial map={kilim} roughness={1} />
    </mesh>
  ))
}

function Banquette({ position, rotationY = 0 }) {
  const cushions = ['#d65c78', '#e8a17a', '#a3243b']
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, 0.275, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.55, 1.2]} />
        <meshStandardMaterial color="#2f6f5e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.7, -0.05]} castShadow>
        <boxGeometry args={[2.9, 0.3, 1.0]} />
        <meshStandardMaterial color="#a3243b" roughness={0.95} />
      </mesh>
      {[-0.95, 0, 0.95].map((x, i) => (
        <mesh key={x} position={[x, 1.15, 0.38]} rotation-x={0.2} castShadow>
          <boxGeometry args={[0.9, 0.7, 0.25]} />
          <meshStandardMaterial color={cushions[i]} roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}

function Seating() {
  return (
    <>
      <Banquette position={[-4.8, 0, 14.0]} />
      <Banquette position={[4.8, 0, 14.0]} />
      <Banquette position={[14.0, 0, 0]} rotationY={Math.PI / 2} />
      <Banquette position={[-14.0, 0, 0]} rotationY={-Math.PI / 2} />

      {/* طاولة نحاسية بفانوس */}
      <group position={[0, 0, 13.9]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.3, 0.8, 12]} />
          <meshStandardMaterial color="#b8872f" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.06, 24]} />
          <meshStandardMaterial color="#b8872f" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <cylinderGeometry args={[0.12, 0.09, 0.4, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2.2} />
        </mesh>
      </group>
    </>
  )
}

export default function Riad() {
  return (
    <>
      <Floor />
      <Walls />
      <Dado />
      <GebsBand />
      <Windows />
      <Eaves />

      <ArcadeSide position={[0, 0, 12]} rotationY={0} />
      <ArcadeSide position={[12, 0, 0]} rotationY={Math.PI / 2} />
      <ArcadeSide position={[-12, 0, 0]} rotationY={-Math.PI / 2} />

      <Fountain />
      {POTS.map(([x, z, kind], i) => (
        <Plant key={i} position={[x, 0, z]} kind={kind} seed={i + 1} />
      ))}
      <Rugs />
      <Seating />

      <Sparkles count={50} scale={[22, 8, 22]} position={[0, 4, 0]} size={2} speed={0.2} opacity={0.5} color="#fff2c2" />
    </>
  )
}