import { useEffect, useState } from 'react'
import { AboutBlock, SkillList, ExperienceList, ContactLinks, ProjectCards } from './Sections'

const H2 = 'mb-4 text-xl font-bold text-amber-300'

export default function QuickView({ onEnter }) {
  const [projects, setProjects] = useState([])

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {})
  }, [])

  return (
    <div className="absolute inset-0 z-30 overflow-y-auto bg-slate-950 text-white">
      <div className="mx-auto max-w-3xl space-y-10 px-6 py-12">
        <AboutBlock />
        <button
          onClick={onEnter}
          className="rounded-full bg-teal-700 px-6 py-2 font-semibold hover:bg-teal-600"
        >
          Enter the Riad
        </button>
        <section>
          <h2 className={H2}>Skills</h2>
          <SkillList />
        </section>
        <section>
          <h2 className={H2}>Experience</h2>
          <ExperienceList />
        </section>
        <section>
          <h2 className={H2}>Projects</h2>
          <ProjectCards projects={projects} />
        </section>
        <section>
          <h2 className={H2}>Contact</h2>
          <ContactLinks />
        </section>
      </div>
    </div>
  )
}