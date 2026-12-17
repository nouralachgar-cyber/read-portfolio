import { useState } from 'react'
import Welcome from './components/Welcome'
import QuickView from './components/QuickView'
import CharacterSelect from './components/CharacterSelect'
import World from './components/World'
import ChatWidget from './components/ChatWidget'

export default function App() {
  const [mode, setMode] = useState('welcome') // welcome | quick | select | play
  const [gender, setGender] = useState(null)

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {mode === 'welcome' && (
        <Welcome onEnter={() => setMode('select')} onQuick={() => setMode('quick')} />
      )}
      {mode === 'quick' && <QuickView onEnter={() => setMode('select')} />}
      {mode === 'select' && (
        <CharacterSelect
          onPick={(g) => {
            setGender(g)
            setMode('play')
          }}
        />
      )}
      {mode === 'play' && (
        <>
          <World gender={gender} />
          <div className="pointer-events-none absolute bottom-3 left-0 w-full text-center text-xs text-white/70">
            WASD / ZQSD move · click + mouse to look · V first-person · E interact · Esc release mouse
          </div>
        </>
      )}
      <ChatWidget />
    </div>
  )
}