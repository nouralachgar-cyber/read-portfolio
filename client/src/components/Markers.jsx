import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'

function Marker({ spot, active }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.rotation.y = t * 1.4
    ref.current.position.y = 2.6 + Math.sin(t * 2 + spot.x) * 0.12
    ref.current.scale.setScalar(active ? 1.35 : 1)
  })
  return (
    <group position={[spot.x, 0, spot.z]}>
      <mesh ref={ref}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={active ? 3 : 1.8} />
      </mesh>
      <Html position={[0, 3.3, 0]} center distanceFactor={10}>
        <div
          className={`pointer-events-none select-none whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${
            active ? 'bg-amber-400 text-black' : 'bg-black/60 text-amber-200'
          }`}
        >
          {spot.label}
        </div>
      </Html>
    </group>
  )
}

export default function Markers({ spots, nearId }) {
  return spots
    .filter((s) => s.kind !== 'project')
    .map((s) => <Marker key={s.id} spot={s} active={nearId === s.id} />)
}