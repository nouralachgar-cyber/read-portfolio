import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { paintSkin, paintDress, paintHairBack } from './skins'

const PX = 0.08 // حجم "البيكسل" فالعالم

// كل جزء: القياس بالبيكسل + بلاصة الطبقة الأولى والثانية فـ skin 64x64
const PARTS = {
  head: { size: [8, 8, 8], base: [0, 0], outer: [32, 0] },
  body: { size: [8, 12, 4], base: [16, 16], outer: [16, 32] },
  rArm: { size: [4, 12, 4], base: [40, 16], outer: [40, 32] },
  lArm: { size: [4, 12, 4], base: [32, 48], outer: [48, 48] },
  rLeg: { size: [4, 12, 4], base: [0, 16], outer: [0, 32] },
  lLeg: { size: [4, 12, 4], base: [16, 48], outer: [0, 48] },
}

// مستطيلات الوجوه فـ skin بنفس تنظيم Minecraft
function faceRects(x, y, w, h, d) {
  return {
    top: [x + d, y, w, d],
    bottom: [x + d + w, y, w, d],
    right: [x, y + d, d, h],
    front: [x + d, y + d, w, h],
    left: [x + d + w, y + d, d, h],
    back: [x + 2 * d + w, y + d, w, h],
  }
}
// ترتيب الوجوه فـ BoxGeometry: +x, -x, +y, -y, +z, -z
const ORDER = ['left', 'right', 'top', 'bottom', 'front', 'back']

function skinBox(w, h, d, ox, oy, inflate) {
  const geo = new THREE.BoxGeometry((w + inflate) * PX, (h + inflate) * PX, (d + inflate) * PX)
  const rects = faceRects(ox, oy, w, h, d)
  const uv = geo.attributes.uv
  ORDER.forEach((name, f) => {
    const [rx, ry, rw, rh] = rects[name]
    const u0 = rx / 64
    const u1 = (rx + rw) / 64
    const vt = 1 - ry / 64
    const vb = 1 - (ry + rh) / 64
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i
      uv.setXY(idx, u0 + uv.getX(idx) * (u1 - u0), vb + uv.getY(idx) * (vt - vb))
    }
  })
  uv.needsUpdate = true
  return geo
}

function Part({ skin, part, position }) {
  const [w, h, d] = part.size
  const gBase = useMemo(() => skinBox(w, h, d, part.base[0], part.base[1], 0), [part])
  const gOuter = useMemo(() => skinBox(w, h, d, part.outer[0], part.outer[1], 1), [part])
  return (
    <group position={position}>
      <mesh geometry={gBase} castShadow>
        <meshStandardMaterial map={skin} roughness={0.9} />
      </mesh>
      <mesh geometry={gOuter} castShadow>
        <meshStandardMaterial map={skin} transparent alphaTest={0.5} roughness={0.9} />
      </mesh>
    </group>
  )
}

function BlockyCharacter({ gender = 'boy', motion }) {
  const girl = gender === 'girl'
  const skin = useMemo(() => paintSkin(gender), [gender])
  const dress = useMemo(() => (girl ? paintDress() : null), [girl])
  const hairTex = useMemo(() => (girl ? paintHairBack() : null), [girl])

  const lArm = useRef()
  const rArm = useRef()
  const lLeg = useRef()
  const rLeg = useRef()
  const amp = useRef(0)
  const maxSwing = girl ? 0.7 : 0.9

  useFrame((_, delta) => {
    const m = motion?.current
    const target = m?.moving ? 1 : 0
    amp.current = THREE.MathUtils.lerp(amp.current, target, 1 - Math.exp(-15 * delta))
    const swing = Math.sin(m?.t ?? 0) * maxSwing * amp.current
    lArm.current.rotation.x = swing
    rArm.current.rotation.x = -swing
    lLeg.current.rotation.x = -swing
    rLeg.current.rotation.x = swing
  })

  return (
    <group>
      {/* الرجلين */}
      <group ref={rLeg} position={[-0.16, 0.96, 0]}>
        <Part skin={skin} part={PARTS.rLeg} position={[0, -0.48, 0]} />
      </group>
      <group ref={lLeg} position={[0.16, 0.96, 0]}>
        <Part skin={skin} part={PARTS.lLeg} position={[0, -0.48, 0]} />
      </group>

      {/* الجسم والراس */}
      <Part skin={skin} part={PARTS.body} position={[0, 1.44, 0]} />
      <Part skin={skin} part={PARTS.head} position={[0, 2.24, 0]} />

      {/* الدراعين */}
      <group ref={rArm} position={[-0.48, 1.92, 0]}>
        <Part skin={skin} part={PARTS.rArm} position={[0, -0.48, 0]} />
      </group>
      <group ref={lArm} position={[0.48, 1.92, 0]}>
        <Part skin={skin} part={PARTS.lArm} position={[0, -0.48, 0]} />
      </group>

      {girl && (
        <>
          {/* تنورة الفستان */}
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[0.84, 0.6, 0.5]} />
            <meshStandardMaterial map={dress} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.425, 0]}>
            <boxGeometry args={[0.86, 0.05, 0.52]} />
            <meshStandardMaterial color="#f9a8d4" />
          </mesh>

          {/* الشعر الطويل ورا */}
          <mesh position={[0, 1.92, -0.3]} castShadow>
            <boxGeometry args={[0.72, 1.15, 0.12]} />
            <meshStandardMaterial map={hairTex} roughness={0.9} />
          </mesh>
          <mesh position={[-0.2, 1.1, -0.3]} castShadow>
            <boxGeometry args={[0.26, 0.5, 0.12]} />
            <meshStandardMaterial map={hairTex} roughness={0.9} />
          </mesh>
          <mesh position={[0.2, 1.17, -0.3]} castShadow>
            <boxGeometry args={[0.26, 0.35, 0.12]} />
            <meshStandardMaterial map={hairTex} roughness={0.9} />
          </mesh>
        </>
      )}
    </group>
  )
}

export default memo(BlockyCharacter)