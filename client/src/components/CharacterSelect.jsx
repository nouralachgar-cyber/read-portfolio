import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import BlockyCharacter from './BlockyCharacter'

function Preview({ gender }) {
  const group = useRef()
  const motion = useRef({ moving: true, t: 0 })
  useFrame((_, delta) => {
    motion.current.t += delta * 6
    group.current.rotation.y += delta * 0.8
  })
  return (
    <group ref={group} position={[0, -1.3, 0]}>
      <BlockyCharacter gender={gender} motion={motion} />
    </group>
  )
}

function Card({ gender, label, onPick }) {
  return (
    <button
      onClick={() => onPick(gender)}
      className="w-56 overflow-hidden rounded-2xl border-2 border-amber-700 bg-slate-900 transition hover:scale-105 hover:border-amber-400"
    >
      <div className="h-64">
        <Canvas camera={{ position: [0, 0, 5], fov: 40 }}>
          <ambientLight intensity={1} />
          <directionalLight position={[3, 5, 4]} intensity={1.5} />
          <Preview gender={gender} />
        </Canvas>
      </div>
      <div className="py-3 text-xl font-bold text-amber-300">{label}</div>
    </button>
  )
}

export default function CharacterSelect({ onPick }) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-slate-950 px-4 text-white">
      <h1 className="text-3xl font-bold">مرحبا بك فالرياض 🕌</h1>
      <p className="text-slate-400">اختار الشخصية ديالك</p>
      <div className="flex flex-wrap justify-center gap-6">
        <Card gender="boy" label="ذكر" onPick={onPick} />
        <Card gender="girl" label="أنثى" onPick={onPick} />
      </div>
    </div>
  )
}