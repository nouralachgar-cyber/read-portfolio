import ProjectPanel from './ProjectPanel'
import { AboutBlock, SkillList, ExperienceList, ContactLinks, ProjectCards } from './Sections'

function Modal({ title, onClose, children }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-700 bg-slate-900 p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-amber-300">{title}</h2>
          <button onClick={onClose} className="rounded-lg border border-slate-600 px-3 py-1 text-sm">
            Close (Esc)
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function Panels({ active, projects, onOpenProject, onClose }) {
  if (!active) return null

  switch (active.kind) {
    case 'project':
      return <ProjectPanel project={active.data} onClose={onClose} />
    case 'projects':
      return (
        <Modal title="Projects" onClose={onClose}>
          <ProjectCards projects={projects} onOpen={onOpenProject} />
        </Modal>
      )
    case 'about':
      return (
        <Modal title="About me" onClose={onClose}>
          <AboutBlock />
        </Modal>
      )
    case 'skills':
      return (
        <Modal title="Skills" onClose={onClose}>
          <SkillList />
        </Modal>
      )
    case 'experience':
      return (
        <Modal title="Experience" onClose={onClose}>
          <ExperienceList />
          <a
            href="/cv.pdf"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-block rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            Download CV
          </a>
        </Modal>
      )
    case 'contact':
      return (
        <Modal title="Contact" onClose={onClose}>
          <ContactLinks />
        </Modal>
      )
    default:
      return null
  }
}