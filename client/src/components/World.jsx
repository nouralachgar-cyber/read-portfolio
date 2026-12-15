import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import * as THREE from 'three'
import Riad, { OBSTACLES } from './Riad'
import ProjectDoors from './ProjectDoors'
import ProjectPanel from './ProjectPanel'
import BlockyCharacter from './BlockyCharacter'
import { doorX, DOOR_Z } from './doors'

const SPEED = 6
const BOUND = 13.2
const TURN_SPEED = 2.4
const MOUSE_SENS = 0.0025

const FORWARD = ['arrowup', 'w', 'z']
const BACKWARD = ['arrowdown', 's']
const STRAFE_L = ['a', 'q']
const STRAFE_R = ['d']
const TURN_L = ['arrowleft']
const TURN_R = ['arrowright']

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t
const isTyping = (e) => ['INPUT', 'TEXTAREA'].includes(e.target?.tagName)

function Player({ projects, onNear, paused, gender }) {
  const lastNear = useRef(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const root = useRef()
  const body = useRef()
  const keys = useRef({})
  const walk = useRef(0)
  const motion = useRef({ moving: false, t: 0 })
  const yaw = useRef(Math.PI) // الجهة: بدايةً كتشوف نحو الأبواب
  const look = useRef(0) // فوق/تحت
  const firstPerson = useRef(false)
  const { camera, gl } = useThree()
  const camTarget = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const down = (e) => {
      if (isTyping(e)) return
      const k = e.key.toLowerCase()
      if (k.startsWith('arrow')) e.preventDefault()
      if (k === 'v' && !e.repeat) firstPerson.current = !firstPerson.current
      keys.current[k] = true
    }
    const up = (e) => (keys.current[e.key.toLowerCase()] = false)

    const el = gl.domElement
    const onClick = () => {
      if (pausedRef.current || document.pointerLockElement === el) return
      try {
        el.requestPointerLock()
      } catch {
        /* ignore */
      }
    }
    const onMove = (e) => {
      if (document.pointerLockElement !== el || pausedRef.current) return
      yaw.current -= e.movementX * MOUSE_SENS
      look.current = clamp(look.current - e.movementY * MOUSE_SENS, -0.9, 0.5)
    }

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    el.addEventListener('click', onClick)
    document.addEventListener('mousemove', onMove)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      el.removeEventListener('click', onClick)
      document.removeEventListener('mousemove', onMove)
    }
  }, [gl])

  useFrame((_, delta) => {
    const pressed = (list) => !pausedRef.current && list.some((k) => keys.current[k])

    // التدوير بالأسهم
    const turn = (pressed(TURN_L) ? 1 : 0) - (pressed(TURN_R) ? 1 : 0)
    yaw.current += turn * TURN_SPEED * delta

    const fwd = (pressed(FORWARD) ? 1 : 0) - (pressed(BACKWARD) ? 1 : 0)
    const str = (pressed(STRAFE_R) ? 1 : 0) - (pressed(STRAFE_L) ? 1 : 0)
    const p = root.current.position
    const moving = fwd !== 0 || str !== 0
    const sin = Math.sin(yaw.current)
    const cos = Math.cos(yaw.current)

    if (moving) {
      // المشي نسبة للجهة اللي كتشوف فيها
      let mx = fwd * sin - str * cos
      let mz = fwd * cos + str * sin
      const len = Math.hypot(mx, mz)
      mx /= len
      mz /= len

      const minZ = projects.length ? DOOR_Z + 1.6 : -BOUND
      p.x = clamp(p.x + mx * SPEED * delta, -BOUND, BOUND)
      p.z = clamp(p.z + mz * SPEED * delta, minZ, BOUND)

      // ما تدوزش من النافورة والأشجار
      for (const o of OBSTACLES) {
        const dx = p.x - o.x
        const dz = p.z - o.z
        const d = Math.hypot(dx, dz) || 0.0001
        if (d < o.r) {
          p.x = o.x + (dx / d) * o.r
          p.z = o.z + (dz / d) * o.r
        }
      }
      walk.current += delta * 10
    }

    // الشخصية دايما كتواجه الجهة اللي كتشوف فيها
    root.current.rotation.y = lerpAngle(
      root.current.rotation.y,
      yaw.current,
      1 - Math.exp(-20 * delta)
    )

    motion.current.moving = moving
    motion.current.t = walk.current
    body.current.position.y = moving ? Math.abs(Math.sin(walk.current)) * 0.08 : 0

    // واش قريب من شي باب؟
    let nearest = null
    for (let i = 0; i < projects.length; i++) {
      const d = Math.hypot(p.x - doorX(i, projects.length), p.z - DOOR_Z)
      if (d < 3.8) {
        nearest = i
        break
      }
    }
    if (nearest !== lastNear.current) {
      lastNear.current = nearest
      onNear(nearest)
    }

    // الكاميرا
    const fp = firstPerson.current
    body.current.visible = !fp

    if (fp) {
      // بعيون الشخصية
      camera.position.set(p.x + sin * 0.25, 2.35, p.z + cos * 0.25)
      const lc = Math.cos(look.current)
      camera.lookAt(
        camera.position.x + sin * lc,
        camera.position.y + Math.sin(look.current),
        camera.position.z + cos * lc
      )
    } else {
      // من ورا الشخصية، كتدور معاها
      const e = 0.3 - look.current
      const dist = 5.2
      const hy = 1.8
      camTarget.set(
        clamp(p.x - sin * Math.cos(e) * dist, -14.3, 14.3),
        Math.max(0.5, hy + Math.sin(e) * dist),
        clamp(p.z - cos * Math.cos(e) * dist, -14.3, 14.3)
      )
      camera.position.lerp(camTarget, 1 - Math.exp(-14 * delta))
      camera.lookAt(p.x, hy, p.z)
    }
  })

  return (
    <group ref={root} position={[0, 0, 8]}>
      <group ref={body}>
        <BlockyCharacter gender={gender} motion={motion} />
      </group>
    </group>
  )
}

export default function World({ gender }) {
  const [projects, setProjects] = useState([])
  const [nearIndex, setNearIndex] = useState(null)
  const [selected, setSelected] = useState(null)
  const nearRef = useRef(null)

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {})
  }, [])

  useEffect(() => {
    nearRef.current = nearIndex
  }, [nearIndex])

  useEffect(() => {
    const onKey = (e) => {
      if (isTyping(e)) return
      const k = e.key.toLowerCase()
      if (k === 'e' && nearRef.current !== null) {
        document.exitPointerLock?.() // نحرر الفأرة باش تقدر تكليكي فـ panel
        setSelected(projects[nearRef.current])
      }
      if (k === 'escape') setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [projects])

  return (
    <>
      <Canvas shadows camera={{ position: [0, 3.2, 13.4], fov: 60 }}>
        <color attach="background" args={['#ffd9b3']} />
        <fog attach="fog" args={['#ffe3c2', 22, 60]} />

        <hemisphereLight args={['#fff1d6', '#5d7a3a', 0.9]} />
        <directionalLight
          position={[-9, 12, 7]}
          intensity={2.2}
          color="#ffd9a0"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0005}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={22}
          shadow-camera-bottom={-22}
          shadow-camera-far={60}
        />

        <Riad />
        <ProjectDoors projects={projects} nearIndex={nearIndex} />
        <Player projects={projects} onNear={setNearIndex} paused={!!selected} gender={gender} />

        <EffectComposer>
          <Bloom intensity={0.35} luminanceThreshold={1.1} luminanceSmoothing={0.2} mipmapBlur />
          <ToneMapping />
          <Vignette offset={0.25} darkness={0.5} />
        </EffectComposer>
      </Canvas>

      {nearIndex !== null && !selected && (
        <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-5 py-2 text-white">
          اضغط E باش تفتح "{projects[nearIndex]?.title}"
        </div>
      )}

      <ProjectPanel project={selected} onClose={() => setSelected(null)} />
    </>
  )
}