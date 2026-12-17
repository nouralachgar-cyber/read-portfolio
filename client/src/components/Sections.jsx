import { profile } from '../content'

const LEVEL_PCT = { Advanced: 90, Intermediate: 65, Beginner: 40 }

export function AboutBlock() {
  return (
    <div>
      <h3 className="text-2xl font-bold text-amber-300">{profile.name}</h3>
      <p className="text-teal-300">{profile.title}</p>
      <p className="mt-3 text-slate-300">{profile.tagline}</p>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{profile.bio}</p>
    </div>
  )
}

export function SkillList() {
  return (
    <ul className="space-y-3">
      {profile.skills.map((s) => (
        <li key={s.name}>
          <div className="flex justify-between text-sm">
            <span>{s.name}</span>
            <span className="text-slate-400">{s.level}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-slate-700">
            <div
              className="h-2 rounded-full bg-amber-400"
              style={{ width: `${LEVEL_PCT[s.level] ?? 50}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ExperienceList() {
  return (
    <div className="space-y-4">
      {profile.experience.map((e) => (
        <div key={e.role + e.period} className="rounded-xl border border-slate-700 bg-slate-800/60 p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <div className="font-semibold text-amber-300">{e.role}</div>
            <div className="text-sm text-slate-400">{e.period}</div>
          </div>
          <div className="text-sm text-teal-300">{e.place}</div>
          <p className="mt-2 text-sm text-slate-300">{e.desc}</p>
        </div>
      ))}
    </div>
  )
}

export function ContactLinks() {
  const rows = [
    ['Email', profile.links.email],
    ['GitHub', profile.links.github],
    ['LinkedIn', profile.links.linkedin],
    ['Vercel', profile.links.vercel],
  ].filter(([, url]) => url)
  return (
    <div className="space-y-2">
      {rows.map(([label, url]) => (
        <a
          key={label}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="block rounded-lg bg-slate-800 px-4 py-3 hover:bg-slate-700"
        >
          {label}
        </a>
      ))}
    </div>
  )
}

export function ProjectCards({ projects, onOpen }) {
  const Tag = onOpen ? 'button' : 'div'
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {projects.map((p) => (
        <Tag
          key={p._id}
          onClick={onOpen ? () => onOpen(p) : undefined}
          className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 text-left hover:border-amber-400"
        >
          <div className="font-semibold text-amber-300">{p.title}</div>
          <p className="mt-1 line-clamp-3 text-sm text-slate-300">{p.summary}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {p.stack?.map((s) => (
              <span key={s} className="rounded-full bg-indigo-600/30 px-2 py-0.5 text-xs text-indigo-200">
                {s}
              </span>
            ))}
          </div>
        </Tag>
      ))}
    </div>
  )
}