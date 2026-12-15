import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { doorX, DOOR_Z } from './doors'
import { useZellige } from './useZellige'

// مستطيل + نص دائرة فوقو = قوس
function Arch({ width, height, depth, color, map, z = 0, emissive = '#000000', emissiveIntensity = 0 }) {
  const r = width / 2
  const matProps = {
    color: map ? '#ffffff' : color,
    map,
    emissive,
    emissiveIntensity,
    roughness: map ? 0.35 : 0.8,
  }
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial {...matProps} />
      </mesh>
      <mesh position={[0, height, 0]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[r, r, depth, 24, 1, false, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial {...matProps} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export default function ProjectDoors({ projects, nearIndex }) {
  const zl = useZellige(2.5, 2)

  return projects.map((p, i) => {
    const active = nearIndex === i
    return (
      <group key={p._id} position={[doorX(i, projects.length), 0, DOOR_Z]}>
        <Arch width={3.4} height={2.7} depth={0.5} color="#e8d5b0" />
        <Arch width={2.8} height={2.4} depth={0.6} color="#0f766e" map={zl} />
        <Arch
          width={1.7}
          height={2.0}
          depth={0.2}
          z={0.32}
          color={active ? '#f59e0b' : '#5b3a1e'}
          emissive={active ? '#f59e0b' : '#000000'}
          emissiveIntensity={active ? 0.8 : 0}
        />
        <mesh position={[0.45, 1.1, 0.46]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>

        <Html position={[0, 5, 0]} center distanceFactor={10}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded-lg bg-black/70 px-3 py-1 text-lg font-bold text-amber-300">
            {p.title}
          </div>
        </Html>
      </group>
    )
  })
}