import { profile } from '../content'

export default function Welcome({ onEnter, onQuick }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-amber-100 via-orange-100 to-amber-200 px-6 text-center text-stone-900">
      <p className="text-sm uppercase tracking-[0.3em] text-teal-800">Portfolio</p>
      <h1 className="mt-3 text-5xl font-bold sm:text-6xl">{profile.name}</h1>
      <p className="mt-3 text-xl text-teal-800">{profile.title}</p>
      <p className="mt-4 max-w-xl text-stone-700">{profile.tagline}</p>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button
          onClick={onEnter}
          className="rounded-full bg-teal-700 px-8 py-3 text-lg font-semibold text-white shadow-lg hover:bg-teal-600"
        >
          Enter the Riad
        </button>
        <button
          onClick={onQuick}
          className="rounded-full border-2 border-teal-700 px-8 py-3 text-lg font-semibold text-teal-800 hover:bg-teal-50"
        >
          Quick view
        </button>
      </div>
      <p className="mt-6 text-xs text-stone-500">
        The interactive riad works best on desktop with keyboard and mouse.
      </p>
    </div>
  )
}