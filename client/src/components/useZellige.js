import { useMemo } from 'react'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'

// كيحمل صورة الزليج ويكررها بالمرايا (بلا خطوط)
export function useZellige(rx = 1, ry = 1, oy = 0) {
  const base = useTexture('/zellige.jpg')
  return useMemo(() => {
    const t = base.clone()
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
    t.repeat.set(rx, ry)
    t.offset.set(0, oy)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.needsUpdate = true
    return t
  }, [base, rx, ry, oy])
}