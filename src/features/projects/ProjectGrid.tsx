import { useEffect, useMemo, useState } from "react"
import { architectureOkKey, getArchitecture } from "../architecture/api"
import { getResearch, researchOkKey } from "../research/api"
import { listProjects, STATUS, timeAgo, type Project, type ProjectStatus } from "./api"
import "./ProjectBoard.css"

const CLAMP = { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" } as const

const TRACK = [
  { id: "AGT-01", note: "" },
  { id: "AGT-02", note: "" },
  { id: "AGT-03", note: "" },
  { id: "AGT-04", note: "Post-MVP" },
  { id: "AGT-05", note: "Post-MVP" },
] as const

type Filter = "all" | "review" | "approved"
type Load = { state: "loading" } | { state: "error"; message: string } | { state: "ready"; projects: Project[] }

function bucket(status: ProjectStatus): Filter {
  if (status === "ready" || status === "completed") return "approved"
  if (status === "draft" || status === "requirements_review" || status === "failed") return "review"
  return "all"
}

function stepOf(status: ProjectStatus): "active" | "done" {
  return status === "ready" || status === "completed" || status === "running" ? "done" : "active"
}

export function ProjectGrid({ shown }: { shown: boolean }) {
  const [load, setLoad] = useState<Load>({ state: "loading" })
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [researchDone, setResearchDone] = useState<ReadonlySet<string>>(new Set())
  const [architectureDone, setArchitectureDone] = useState<ReadonlySet<string>>(new Set())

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

  useEffect(() => {
    if (!shown || load.state !== "ready") return
    const approved = load.projects.filter((project) => project.status === "ready" || project.status === "completed")
    let alive = true
    void Promise.all(
      approved.map(async (project) => {
        try {
          const { report } = await getResearch(project.id)
          const research = Boolean(report && localStorage.getItem(researchOkKey(report.id)) === "1")
          if (!research) return { id: project.id, research: false, architecture: false }
          const { document } = await getArchitecture(project.id)
          const architecture = Boolean(document && localStorage.getItem(architectureOkKey(document.id)) === "1")
          return { id: project.id, research, architecture }
        } catch {
          return { id: project.id, research: false, architecture: false }
        }
      }),
    ).then((rows) => {
      if (!alive) return
      setResearchDone(new Set(rows.filter((row) => row.research).map((row) => row.id)))
      setArchitectureDone(new Set(rows.filter((row) => row.architecture).map((row) => row.id)))
    })
    return () => {
      alive = false
    }
  }, [shown, load])

  const ready = load.state === "ready" ? load.projects : []
  const codes = useMemo(() => {
    const ordered = [...ready].sort((a, b) => a.created_at.localeCompare(b.created_at))
    return new Map(ordered.map((project, index) => [project.id, `PRJ-${String(index + 1).padStart(2, "0")}`]))
  }, [ready])

  const reviewCount = ready.filter((project) => bucket(project.status) === "review").length
  const approvedCount = ready.filter((project) => bucket(project.status) === "approved").length
  const needle = query.trim().toLowerCase()
  const visible = [...ready]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .filter((project) => filter === "all" || bucket(project.status) === filter)
    .filter((project) => {
      if (!needle) return true
      return `${project.name} ${project.idea_description}`.toLowerCase().includes(needle)
    })

  return (
    <div className="board">
      <div className="page-head">
        <div>
          <h1>Mis proyectos</h1>
          <p className="muted">Retoma cualquier proyecto donde lo dejaste.</p>
        </div>
        <a className="btn board-cta" href="#nuevo-proyecto">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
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
        <>
          <div className="board-tools">
            <div className="board-filters" role="group" aria-label="Filtrar proyectos">
              <FilterButton current={filter} id="all" count={ready.length} onSelect={setFilter}>
                Todos
              </FilterButton>
              <FilterButton current={filter} id="review" count={reviewCount} dot="review" onSelect={setFilter}>
                Por aprobar
              </FilterButton>
              <FilterButton current={filter} id="approved" count={approvedCount} dot="approved" onSelect={setFilter}>
                Aprobados
              </FilterButton>
            </div>
            <p className="board-mvp">
              <span className="board-dot board-dot--ok" aria-hidden="true" />
              MVP: [AGT-01] Requisitos, [AGT-02] Investigación y [AGT-03] Arquitectura disponibles · [AGT-04]–[AGT-05] Post-MVP
            </p>
            <label className="board-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="6" />
                <path d="M16 16l4 4" />
              </svg>
              <span className="sr">Buscar proyecto</span>
              <input
                value={query}
                placeholder="Buscar proyecto..."
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>

          <div className="proj-grid">
            {visible.map((project) => {
              const status = STATUS[project.status] ?? STATUS.draft
              const step = stepOf(project.status)
              const approved = bucket(project.status) === "approved"
              const research = researchDone.has(project.id) ? "done" : step === "done" ? "active" : undefined
              const architecture = architectureDone.has(project.id) ? "done" : research === "done" ? "active" : undefined
              return (
                <article key={project.id} className="pcard">
                  <header className="pcard-top">
                    <span className={`state ${status.className}`}>{status.label}</span>
                    <span className="pcard-code">[{codes.get(project.id)}]</span>
                  </header>
                  <h2>{project.name}</h2>
                  <p style={CLAMP}>{project.idea_description}</p>
                  <ol className="track" aria-label={`Avance de ${project.name}`}>
                    {TRACK.map((agent, index) => {
                      const stateClass =
                        index === 0
                          ? step === "done"
                            ? "is-done"
                            : "is-active"
                          : index === 1 && research
                            ? research === "done"
                              ? "is-done"
                              : "is-active"
                            : index === 2 && architecture
                              ? architecture === "done"
                                ? "is-done"
                                : "is-active"
                              : undefined
                      return (
                        <li key={agent.id} className={stateClass}>
                          <span className="track-bar" aria-hidden="true">
                            <span />
                          </span>
                          <span className="track-id">[{agent.id}]</span>
                          {index === 0 && step === "done" && <span className="track-note">Aprobado</span>}
                          {index === 1 && research === "done" && <span className="track-note">Aprobado</span>}
                          {index === 1 && research === "active" && <span className="track-note">En curso</span>}
                          {index === 2 && architecture === "done" && <span className="track-note">Aprobado</span>}
                          {index === 2 && architecture === "active" && <span className="track-note">En curso</span>}
                          {agent.note && <span className="track-note">{agent.note}</span>}
                        </li>
                      )
                    })}
                  </ol>
                  <footer className="pcard-foot">
                    <span>Actualizado {timeAgo(project.updated_at)}</span>
                    <a className={approved ? "deliver" : "review-link"} href={`#proyecto/${project.id}`}>
                      {approved ? "Ver entregable" : "Revisar requisitos"}{" "}
                      <span className="arr" aria-hidden="true">
                        →
                      </span>
                    </a>
                  </footer>
                </article>
              )
            })}
            {visible.length === 0 && needle && (
              <p className="board-empty" role="status">
                Ningún proyecto coincide con “{query.trim()}”.
              </p>
            )}
            <a className="pcard new" href="#nuevo-proyecto">
              <span className="plus" aria-hidden="true">
                +
              </span>
              <span>{ready.length ? "Empezar otro proyecto" : "Empieza tu primer proyecto"}</span>
            </a>
          </div>
        </>
      )}
    </div>
  )
}

function FilterButton({
  current,
  id,
  count,
  dot,
  onSelect,
  children,
}: {
  current: Filter
  id: Filter
  count: number
  dot?: "review" | "approved"
  onSelect: (id: Filter) => void
  children: string
}) {
  const on = current === id
  return (
    <button type="button" aria-pressed={on} className={on ? "is-on" : undefined} onClick={() => onSelect(id)}>
      {dot && <span className={`board-dot board-dot--${dot}`} aria-hidden="true" />}
      {children} ({count})
    </button>
  )
}
