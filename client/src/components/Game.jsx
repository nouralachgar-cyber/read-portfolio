import { useEffect, useRef, useState } from 'react'

const WORLD_W = 960
const WORLD_H = 540
const SIZE = 48
const SPEED = 4

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

// Arrows + WASD + ZQSD (AZERTY)
const LEFT = ['arrowleft', 'a', 'q']
const RIGHT = ['arrowright', 'd']
const UP = ['arrowup', 'w', 'z']
const DOWN = ['arrowdown', 's']

export default function Game() {
  const [pos, setPos] = useState({ x: WORLD_W / 2 - SIZE / 2, y: WORLD_H - 140 })
  const [facing, setFacing] = useState(1) // 1 = right, -1 = left
  const keys = useRef({})

  useEffect(() => {
    const down = (e) => {
      const k = e.key.toLowerCase()
      if (k.startsWith('arrow')) e.preventDefault()
      keys.current[k] = true
    }
    const up = (e) => {
      keys.current[e.key.toLowerCase()] = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)

const pressed = (list) => !pausedRef.current && list.some((k) => keys.current[k])

    let raf
    const loop = () => {
      let dx = 0
      let dy = 0
      if (pressed(LEFT)) dx -= SPEED
      if (pressed(RIGHT)) dx += SPEED
      if (pressed(UP)) dy -= SPEED
      if (pressed(DOWN)) dy += SPEED

      if (dx || dy) {
        if (dx) setFacing(dx > 0 ? 1 : -1)
        setPos((p) => ({
          x: clamp(p.x + dx, 0, WORLD_W - SIZE),
          y: clamp(p.y + dy, 60, WORLD_H - SIZE), // 60 = ma-ydkhelch l-jdar d l-fou9
        }))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  return (
    <div className="flex justify-center">
      <div
        className="relative overflow-hidden rounded-2xl border-4 border-amber-900 shadow-2xl"
        style={{
          width: WORLD_W,
          height: WORLD_H,
          // أرضية بحال zellige: مربعات متبدلة
          backgroundColor: '#b45309',
          backgroundImage:
            'repeating-conic-gradient(#c2410c 0% 25%, #9a3412 0% 50%)',
          backgroundSize: '64px 64px',
        }}
      >
        {/* الجدار ديال فوق */}
        <div
          className="absolute left-0 top-0 w-full"
          style={{ height: 60, background: 'linear-gradient(#0f766e, #115e59)' }}
        />

        {/* النافورة فالوسط */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 select-none text-7xl"
          style={{ left: WORLD_W / 2, top: WORLD_H / 2 - 30 }}
        >
          ⛲
        </div>

        {/* الشخصية */}
        <div
          className="absolute select-none text-4xl leading-none"
          style={{
            left: pos.x,
            top: pos.y,
            width: SIZE,
            height: SIZE,
            transform: `scaleX(${facing})`,
          }}
        >
          🧑‍💻
        </div>
      </div>
    </div>
  )
}