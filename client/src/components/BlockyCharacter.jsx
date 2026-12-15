import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const SKIN = '#e0ac69'

function Box({ p = [0, 0, 0], s, c }) {
  return (
    <mesh position={p} castShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} />
    </mesh>
  )
}

export default function BlockyCharacter({ gender = 'boy', motion }) {
  const lArm = useRef()
  const rArm = useRef()
  const lLeg = useRef()
  const rLeg = useRef()
  const amp = useRef(0)

  const girl = gender === 'girl'
  const torso = girl ? '#fdf2f8' : '#f5f5f4'
  const sleeve = girl ? '#f472b6' : '#1c1917'
  const legs = girl ? SKIN : '#1c1917'
  const hair = girl ? '#4a2c1a' : '#2b1b12'

  useFrame((_, delta) => {
    const m = motion?.current
    const target = m?.moving ? 1 : 0
    amp.current = THREE.MathUtils.lerp(amp.current, target, 1 - Math.exp(-15 * delta))
    const swing = Math.sin(m?.t ?? 0) * 0.9 * amp.current
    lArm.current.rotation.x = swing
    rArm.current.rotation.x = -swing
    lLeg.current.rotation.x = -swing
    rLeg.current.rotation.x = swing
  })

  return (
    <group>
      {/* الرجلين */}
      <group ref={lLeg} position={[-0.16, 0.96, 0]}>
        <Box p={[0, -0.48, 0]} s={[0.32, 0.96, 0.32]} c={legs} />
        <Box p={[0, -0.9, 0.03]} s={[0.34, 0.14, 0.38]} c="#ffffff" />
      </group>
      <group ref={rLeg} position={[0.16, 0.96, 0]}>
        <Box p={[0, -0.48, 0]} s={[0.32, 0.96, 0.32]} c={legs} />
        <Box p={[0, -0.9, 0.03]} s={[0.34, 0.14, 0.38]} c="#ffffff" />
      </group>

      {/* الجسم */}
      <Box p={[0, 1.44, 0]} s={[0.64, 0.96, 0.32]} c={torso} />

      {girl ? (
        <>
          {/* الفستان */}
          <Box p={[0, 0.6, 0]} s={[0.84, 0.8, 0.5]} c="#fdf2f8" />
          <Box p={[0, 0.22, 0]} s={[0.86, 0.06, 0.52]} c="#f9a8d4" />
        </>
      ) : (
        <>
          {/* الجاكيت الكحل مفتوح على الهودي */}
          <Box p={[-0.28, 1.44, 0.01]} s={[0.12, 0.96, 0.34]} c="#1c1917" />
          <Box p={[0.28, 1.44, 0.01]} s={[0.12, 0.96, 0.34]} c="#1c1917" />
          <Box p={[0, 1.96, -0.02]} s={[0.7, 0.14, 0.38]} c="#f5f5f4" />
        </>
      )}

      {/* الدراعين */}
      <group ref={lArm} position={[-0.48, 1.92, 0]}>
        <Box p={[0, -0.38, 0]} s={[0.32, 0.76, 0.32]} c={sleeve} />
        <Box p={[0, -0.86, 0]} s={[0.32, 0.2, 0.32]} c={SKIN} />
      </group>
      <group ref={rArm} position={[0.48, 1.92, 0]}>
        <Box p={[0, -0.38, 0]} s={[0.32, 0.76, 0.32]} c={sleeve} />
        <Box p={[0, -0.86, 0]} s={[0.32, 0.2, 0.32]} c={SKIN} />
      </group>

      {/* الراس */}
      <Box p={[0, 2.24, 0]} s={[0.64, 0.64, 0.64]} c={SKIN} />
      {/* العينين والخدود */}
      <Box p={[-0.15, 2.28, 0.325]} s={[0.12, 0.06, 0.02]} c="#111111" />
      <Box p={[0.15, 2.28, 0.325]} s={[0.12, 0.06, 0.02]} c="#111111" />
      <Box p={[-0.2, 2.17, 0.325]} s={[0.12, 0.07, 0.02]} c="#f9a8b8" />
      <Box p={[0.2, 2.17, 0.325]} s={[0.12, 0.07, 0.02]} c="#f9a8b8" />

      {/* الشعر */}
      <Box p={[0, 2.6, 0]} s={[0.7, 0.16, 0.7]} c={hair} />
      <Box p={[0, 2.47, 0.33]} s={[0.7, 0.18, 0.1]} c={hair} />
      <Box p={[-0.36, 2.3, 0]} s={[0.08, 0.5, 0.66]} c={hair} />
      <Box p={[0.36, 2.3, 0]} s={[0.08, 0.5, 0.66]} c={hair} />
      {girl ? (
        <>
          <Box p={[0, 1.95, -0.33]} s={[0.7, 1.2, 0.1]} c={hair} />
          <Box p={[0.3, 2.5, 0.3]} s={[0.14, 0.14, 0.08]} c="#f472b6" />
        </>
      ) : (
        <Box p={[0, 2.3, -0.33]} s={[0.7, 0.6, 0.08]} c={hair} />
      )}
    </group>
  )
}