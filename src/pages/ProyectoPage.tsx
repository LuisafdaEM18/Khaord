import { useEffect, useState } from "react"
import { AppShell } from "../features/projects/AppShell"
import { listProjects } from "../features/projects/api"
import { ProjectWorkspace, type WorkspaceProject } from "../features/requirements/ProjectWorkspace"

type Load =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "error"; message: string }
  | { state: "ready"; project: WorkspaceProject }

/** `#proyecto/<id>` */
const idFromHash = () => location.hash.replace(/^#/, "").split("/")[1] ?? ""

export function ProyectoPage({ hidden }: { hidden: boolean }) {
  const [id, setId] = useState(idFromHash)
  const [load, setLoad] = useState<Load>({ state: "loading" })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const onHash = () => setId(idFromHash())
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  // The server has no "get one project" endpoint yet, so the project comes from the user's list.
  useEffect(() => {
    if (hidden) return
    if (!id) {
      setLoad({ state: "missing" })
      return
    }
    let alive = true
    setLoad((current) =>
      current.state === "ready" && current.project.id === id ? current : { state: "loading" },
    )
    listProjects()
      .then((projects) => {
        if (!alive) return
        const found = projects.find((p) => p.id === id)
        setLoad(
          found
            ? { state: "ready", project: { id: found.id, name: found.name, idea: found.idea_description } }
            : { state: "missing" },
        )
      })
      .catch((error: Error) => alive && setLoad({ state: "error", message: error.message }))
    return () => {
      alive = false
    }
  }, [hidden, id, attempt])

  useEffect(() => {
    if (!hidden && load.state === "ready") document.title = `${load.project.name} · KHAORD`
  }, [hidden, load])

  return (
    <div className="view" data-view="proyecto" hidden={hidden}>
      <AppShell>
        {load.state === "loading" && (
          <p className="muted" role="status">
            Cargando el proyecto…
          </p>
        )}
        {load.state === "missing" && (
          <>
            <h1>No encontramos este proyecto</h1>
            <p className="muted" style={{ margin: "10px 0 20px" }}>
              Puede que se haya borrado o que pertenezca a otra cuenta.
            </p>
            <a className="btn btn--primary" href="#proyectos">
              Ver mis proyectos
            </a>
          </>
        )}
        {load.state === "error" && (
          <div className="form-error" role="alert">
            {load.message}{" "}
            <button className="btn btn--line btn--small" type="button" onClick={() => setAttempt((n) => n + 1)}>
              Reintentar
            </button>
          </div>
        )}
        {load.state === "ready" && !hidden && <ProjectWorkspace key={load.project.id} project={load.project} />}
      </AppShell>
    </div>
  )
}
