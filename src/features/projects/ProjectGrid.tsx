import { useEffect, useState } from "react"
import { listProjects, STATUS, timeAgo, type Project } from "./api"

/** Long ideas show three lines in the card. */
const CLAMP = { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" } as const

type Load = { state: "loading" } | { state: "error"; message: string } | { state: "ready"; projects: Project[] }

export function ProjectGrid({ shown }: { shown: boolean }) {
  const [load, setLoad] = useState<Load>({ state: "loading" })
  const [attempt, setAttempt] = useState(0)

  // Reload every time the page is shown, so a project created or approved elsewhere appears.
  useEffect(() => {
    if (!shown) return
    let alive = true
    setLoad((current) => (current.state === "ready" ? current : { state: "loading" }))
    listProjects()
      .then((projects) => alive && setLoad({ state: "ready", projects }))
      .catch((error: Error) => alive && setLoad({ state: "error", message: error.message }))
    return () => {
      alive = false
    }
  }, [shown, attempt])

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mis proyectos</h1>
          <p className="muted">Retoma cualquier proyecto donde lo dejaste.</p>
        </div>
        <a className="btn btn--primary" href="#nuevo-proyecto">
          Nuevo proyecto <span className="arr" aria-hidden="true">→</span>
        </a>
      </div>

      {load.state === "loading" && (
        <p className="muted" role="status">
          Cargando tus proyectos…
        </p>
      )}

      {load.state === "error" && (
        <div className="form-error" role="alert">
          {load.message}{" "}
          <button className="btn btn--line btn--small" type="button" onClick={() => setAttempt((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {load.state === "ready" && (
        <div className="proj-grid">
          {load.projects.map((project) => {
            const status = STATUS[project.status] ?? STATUS.draft
            return (
              <a key={project.id} className="pcard" href={`#proyecto/${project.id}`}>
                <span className={`state ${status.className}`}>{status.label}</span>
                <h2>{project.name}</h2>
                <p style={CLAMP}>{project.idea_description}</p>
                <span className="foot">
                  <span>Actualizado</span>
                  <span className="mono">{timeAgo(project.updated_at)}</span>
                </span>
              </a>
            )
          })}
          <a className="pcard new" href="#nuevo-proyecto">
            <span className="plus" aria-hidden="true">
              +
            </span>
            <span>{load.projects.length ? "Empezar otro proyecto" : "Empieza tu primer proyecto"}</span>
          </a>
        </div>
      )}
    </>
  )
}
