import { useEffect, useRef, useState } from 'react'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Salam! Sowwelni 3la projets, stack, wla experience dyal had developer.' },
  ])
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  async function send() {
    const text = input.trim()
    if (!text || loading) return

    const next = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setLoading(true)

    try {
      // L-message l-awwal dyal assistant (salam) makaysiftoch, khasso ybda b user
      const payload = next.filter((_, i) => i > 0)
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payload }),
      })
      if (!res.ok) throw new Error('Request failed')
      const data = await res.json()
      setMessages([...next, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Wa9e3 mochkil, 3awd jarreb mn ba3d.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open && (
        <div className="mb-4 flex h-[28rem] w-80 flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl sm:w-96">
          <div className="border-b border-slate-700 px-4 py-3 text-sm font-semibold">
            Ask my portfolio
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                <span
                  className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    m.role === 'user' ? 'bg-indigo-600' : 'bg-slate-800'
                  }`}
                >
                  {m.content}
                </span>
              </div>
            ))}
            {loading && <div className="text-sm text-slate-400">kaykteb...</div>}
            <div ref={bottomRef} />
          </div>

          <div className="flex gap-2 border-t border-slate-700 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Kteb souale dyalek..."
              className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none"
            />
            <button
              onClick={send}
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-2xl shadow-lg hover:bg-indigo-500"
      >
        {open ? '✕' : '💬'}
      </button>
    </div>
  )
}