import { useState } from 'react'
import World from './components/World'
import CharacterSelect from './components/CharacterSelect'
import ChatWidget from './components/ChatWidget'

export default function App() {
  const [gender, setGender] = useState(null)

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {gender ? <World gender={gender} /> : <CharacterSelect onPick={setGender} />}
     {gender && (
  <div className="pointer-events-none absolute left-0 top-4 w-full text-center text-sm text-white/80">
    ZQSD تمشي · ← → ولا الفأرة (كليكي) تدور · V تبدل المنظور · Esc تحرر الفأرة
  </div>
)}
      <ChatWidget />
    </div>
  )
}