import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Sparkles } from '@react-three/drei'
import { useZellige } from './useZellige'

const TREES = [
  [-8, -7],
  [8, -7],
  [-8, 8],
  [8, 8],
]

// الحواجز اللي الشخصية ما تدوزش منها (النافورة + جدوع الأشجار)
export const OBSTACLES = [
  { x: 0, z: 0, r: 3.2 },
  ...TREES.map(([x, z]) => ({ x, z, r: 0.9 })),
]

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

function makeTexture(draw, size, rx, ry, nearest = true) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d'), size)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  if (nearest) t.magFilter = THREE.NearestFilter
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function drawGrass(ctx, size) {
  const r = rng(1)
  const greens = ['#5a9a2f', '#63a537', '#4f8c2a', '#6bb03c', '#589a30']
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      ctx.fillStyle = pick(r, greens)
      ctx.fillRect(x, y, 1, 1)
    }
}

function drawBricks(ctx, size) {
  const r = rng(3)
  const cols = ['#d9c19a', '#cdb48a', '#e2cca6', '#c9ae84']
  ctx.fillStyle = '#a8957a'
  ctx.fillRect(0, 0, size, size)
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 32 : 0
    for (let x = -64 + off; x < size; x += 64) {
      ctx.fillStyle = pick(r, cols)
      ctx.fillRect(x + 2, row * 32 + 2, 60, 28)
    }
  }
}

function drawZellige(ctx, size) {
  ctx.fillStyle = '#0f766e'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#f59e0b'
  ctx.beginPath()
  ctx.moveTo(128, 16)
  ctx.lineTo(240, 128)
  ctx.lineTo(128, 240)
  ctx.lineTo(16, 128)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#b91c1c'
  ctx.beginPath()
  ctx.arc(128, 128, 44, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fde68a'
  ctx.lineWidth = 6
  ctx.strokeRect(0, 0, size, size)
}

// مكعبات كثيرة فـ draw call وحدة (instancing)
function Voxels({ items, size = 0.5, castShadow = true }) {
  const ref = useRef()
  useLayoutEffect(() => {
    if (!items.length) return
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    items.forEach((it, i) => {
      m.setPosition(it.p[0], it.p[1], it.p[2])
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(it.c))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [items])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={castShadow}>
      <boxGeometry args={[size, size, size]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  )
}

// ---------- generators ----------
function makeMerlons() {
  const out = []
  const c = '#e2cca6'
  for (let t = -14.4; t <= 14.5; t += 1.6) {
    out.push({ p: [t, 5.4, -15], c }, { p: [t, 5.4, 15], c })
    out.push({ p: [-15, 5.4, t], c }, { p: [15, 5.4, t], c })
  }
  return out
}

function makeIvy() {
  const r = rng(7)
  const out = []
  const greens = ['#3f7d20', '#4c9a25', '#5fb030', '#2f6a1a']
  const pinks = ['#f472b6', '#ec4899', '#f9a8d4']
  const walls = [
    { axis: 'x', fixed: -14.55 }, // سور شمالي (z ثابت)
    { axis: 'x', fixed: 14.55, south: true },
    { axis: 'z', fixed: -14.55 },
    { axis: 'z', fixed: 14.55 },
  ]
  walls.forEach((w, wi) => {
    for (let v = 0; v < 40; v++) {
      const along = (r() * 2 - 1) * 14
      const len = 1.5 + r() * 3.5
      for (let y = 4.85; y > 4.85 - len; y -= 0.35) {
        const a = along + (r() - 0.5) * 0.5
        const d = r() * 0.1
        const flower = r() < 0.14
        const color = flower ? pick(r, pinks) : pick(r, greens)
        const out2 = flower ? 0.08 : 0
        const inward = wi % 2 === 0 ? 1 : -1 // الشمال/الغرب كيدخلو لداخل بـ +
        if (w.axis === 'x') {
          const z = w.fixed + (wi === 0 ? d + out2 : -(d + out2))
          out.push({ p: [a, y, z], c: color })
        } else {
          const x = w.fixed + (wi === 2 ? d + out2 : -(d + out2))
          out.push({ p: [x, y, a], c: color })
        }
        void inward
      }
    }
  })
  return out
}

function makeFlowers() {
  const r = rng(11)
  const out = []
  const pinks = ['#f9a8d4', '#f472b6', '#fbcfe8', '#ffffff']
  while (out.length < 320) {
    const x = (r() * 2 - 1) * 14
    const z = (r() * 2 - 1) * 14
    if (Math.abs(x) < 2.1 || Math.abs(z) < 2.1) continue // ممرات zellige
    if (Math.hypot(x, z) < 4) continue
    out.push({ p: [x, 0.1, z], c: '#3f7d20' })
    out.push({ p: [x, 0.3, z], c: pick(r, pinks) })
  }
  return out
}

function makeLeaves() {
  const r = rng(21)
  const leaves = []
  const fruits = []
  const greens = ['#3f7d20', '#4c9a25', '#5fb030', '#2f6a1a', '#6ec23a']
  const step = 0.7
  const R = 2.1
  const cy = 4.4
  TREES.forEach(([tx, tz]) => {
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++)
        for (let k = -3; k <= 3; k++) {
          const x = i * step
          const y = j * step
          const z = k * step
          if (Math.hypot(x, y * 1.2, z) > R || r() < 0.25) continue
          leaves.push({ p: [tx + x, cy + y, tz + z], c: pick(r, greens) })
        }
    for (let f = 0; f < 10; f++) {
      const th = r() * Math.PI * 2
      const ph = Math.acos(2 * r() - 1)
      fruits.push({
        p: [
          tx + R * 0.95 * Math.sin(ph) * Math.cos(th),
          cy + R * 0.85 * Math.cos(ph),
          tz + R * 0.95 * Math.sin(ph) * Math.sin(th),
        ],
        c: '#f97316',
      })
    }
  })
  return { leaves, fruits }
}

// ---------- scene parts ----------
function Ground() {
  const grass = useMemo(() => makeTexture(drawGrass, 32, 3.75, 3.75), [])
  const pathZ = useZellige(1, 6.67)
  const pathX = useZellige(10, 0.667, 0.167)
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[3, 30]} />
        <meshStandardMaterial map={pathZ} roughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[30, 3]} />
        <meshStandardMaterial map={pathX} roughness={0.35} />
      </mesh>
    </>
  )
}


// شريط زليج أسفل الأسوار (dado)
function Dado() {
  const zl = useZellige(24.5, 0.78)
  const items = [
    { pos: [0, 0.7, -14.66], size: [29.4, 1.4, 0.08] },
    { pos: [0, 0.7, 14.66], size: [29.4, 1.4, 0.08] },
    { pos: [-14.66, 0.7, 0], size: [0.08, 1.4, 29.4] },
    { pos: [14.66, 0.7, 0], size: [0.08, 1.4, 29.4] },
  ]
  return items.map((w, i) => (
    <mesh key={i} position={w.pos} receiveShadow>
      <boxGeometry args={w.size} />
      <meshStandardMaterial map={zl} roughness={0.35} />
    </mesh>
  ))
}


function Walls() {
  const brick = useMemo(() => makeTexture(drawBricks, 128, 15, 2.5), [])
  const walls = [
    { pos: [0, 2.5, -15], size: [30, 5, 0.6] },
    { pos: [0, 2.5, 15], size: [30, 5, 0.6] },
    { pos: [-15, 2.5, 0], size: [0.6, 5, 30] },
    { pos: [15, 2.5, 0], size: [0.6, 5, 30] },
  ]
  return walls.map((w, i) => (
    <mesh key={i} position={w.pos} castShadow receiveShadow>
      <boxGeometry args={w.size} />
      <meshStandardMaterial map={brick} roughness={0.95} />
    </mesh>
  ))
}

function Trunks() {
  return TREES.map(([x, z]) => (
    <mesh key={`${x}${z}`} position={[x, 1.6, z]} castShadow receiveShadow>
      <boxGeometry args={[0.6, 3.2, 0.6]} />
      <meshStandardMaterial color="#7c4a1e" roughness={1} />
    </mesh>
  ))
}

function Lantern({ position, dir }) {
  return (
    <group position={position}>
      <mesh position={[dir * 0.45, 0.8, 0]}>
        <boxGeometry args={[0.9, 0.06, 0.06]} />
        <meshStandardMaterial color="#3f3f46" />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.6, 6]} />
        <meshStandardMaterial color="#3f3f46" />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <coneGeometry args={[0.32, 0.3, 8]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.3, 0.2, 0.7, 8]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2.2} />
      </mesh>
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[0.12, 0.04, 0.14, 8]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
    </group>
  )
}

function Fountain() {
  const stone = '#efe2c4'
  const zl = useZellige(14, 0.4)
  return (
    <group>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.9, 2.9, 0.2, 8]} />
        <meshStandardMaterial color="#0f766e" />
      </mesh>
      {/* الحوض بالزليج */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.5, 2.7, 0.6, 8]} />
        <meshStandardMaterial attach="material-0" map={zl} roughness={0.35} />
        <meshStandardMaterial attach="material-1" color={stone} />
        <meshStandardMaterial attach="material-2" color={stone} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[2.15, 2.15, 0.1, 8]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.35} roughness={0.1} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.35, 1.4, 8]} />
        <meshStandardMaterial color={stone} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.9, 0.4, 0.25, 8]} />
        <meshStandardMaterial color="#0f766e" />
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}

export default function Riad() {
  const merlons = useMemo(makeMerlons, [])
  const ivy = useMemo(makeIvy, [])
  const flowers = useMemo(makeFlowers, [])
  const { leaves, fruits } = useMemo(makeLeaves, [])

  return (
    <>
      <Ground />
      <Dado />
      <Walls />
      <Voxels items={merlons} size={0.8} />
      <Voxels items={ivy} size={0.35} />
      <Voxels items={flowers} size={0.2} castShadow={false} />
      <Trunks />
      <Voxels items={leaves} size={0.7} />
      <Voxels items={fruits} size={0.3} />
      <Fountain />

      {[-8, 0, 8].map((z) => (
        <group key={z}>
          <Lantern position={[-13.6, 3.6, z]} dir={-1} />
          <Lantern position={[13.6, 3.6, z]} dir={1} />
        </group>
      ))}

      {/* غبار ذهبي كيطير فالضو */}
      <Sparkles count={80} scale={[26, 7, 26]} position={[0, 3.5, 0]} size={3} speed={0.25} opacity={0.7} color="#fff2c2" />
    </>
  )
}