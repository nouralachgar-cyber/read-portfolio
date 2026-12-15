export default function ProjectPanel({ project, onClose }) {
  if (!project) return null
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-700 bg-slate-900 p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-amber-300">{project.title}</h2>
        <p className="mt-2 text-slate-200">{project.summary}</p>
        {project.description && (
          <p className="mt-3 text-sm text-slate-400">{project.description}</p>
        )}

        {project.stack?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <span key={s} className="rounded-full bg-indigo-600/30 px-3 py-1 text-xs text-indigo-200">
                {s}
              </span>
            ))}
          </div>
        )}

        {project.highlights?.length > 0 && (
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-300">
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer"
               className="rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600">
              GitHub
            </a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer"
               className="rounded-lg bg-indigo-600 px-4 py-2 text-sm hover:bg-indigo-500">
              Live demo
            </a>
          )}
          <button onClick={onClose} className="ml-auto rounded-lg border border-slate-600 px-4 py-2 text-sm">
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  )
}