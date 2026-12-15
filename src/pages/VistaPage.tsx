import { useEffect, useState } from "react"
import { downloadDevelopment, getDevelopment, type CodeBuild } from "../features/development/api"
import { buildPreview } from "../features/development/preview"
import { AppShell } from "../features/projects/AppShell"
import { ApiError } from "../shared/api/client"
import { getProject } from "../features/projects/api"
import "./VistaPage.css"

type Load =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "wait" }
  | { state: "error"; message: string }
  | { state: "ready"; name: string; html: string; version: number }

const idFromHash = () => location.hash.replace(/^#/, "").split("/")[1] ?? ""

/** `#vista/<id>` shows the home page the development agent wrote. */
export function VistaPage({ hidden }: { hidden: boolean }) {
  const [id, setId] = useState(idFromHash)
  const [load, setLoad] = useState<Load>({ state: "loading" })
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState("")

  useEffect(() => {
    const onHash = () => setId(idFromHash())
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  useEffect(() => {
    if (hidden || !id) return
    let alive = true
    setLoad({ state: "loading" })
    void (async () => {
      try {
        const [project, state] = await Promise.all([getProject(id), getDevelopment(id)])
        if (!alive) return
        const build: CodeBuild | null = state.build
        if (!build || build.status !== "completed") {
          setLoad({ state: "wait" })
          return
        }
        const preview = buildPreview(project.name, build.plan.summary ?? "", build.files)
        setLoad({ state: "ready", name: project.name, html: preview.html, version: build.version })
      } catch (error) {
        if (!alive) return
        const missing = error instanceof ApiError && (error.status === 404 || error.status === 422)
        setLoad(missing ? { state: "missing" } : { state: "error", message: error instanceof Error ? error.message : "Algo salió mal." })
      }
    })()
    return () => {
      alive = false
    }
  }, [hidden, id])

  return (
    <div className="view" data-view="vista" hidden={hidden}>
      <AppShell>
        <a className="back" href={id ? `#proyecto/${id}` : "#proyectos"}>
          ← Volver al proyecto
        </a>
        {load.state === "loading" && <p className="muted">Cargando la vista…</p>}
        {load.state === "missing" && <h1>No encontramos este proyecto</h1>}
        {load.state === "wait" && <p className="muted">El agente todavía no termina las vistas.</p>}
        {load.state === "error" && <p className="form-error">{load.message}</p>}
        {load.state === "ready" && (
          <>
            <div className="vista-bar">
              <p className="muted vista-note">Vista en HTML para poder verla aquí. El código se exporta en el lenguaje en que se escribió.</p>
              <button
                className="btn btn--primary btn--small"
                type="button"
                disabled={exporting}
                onClick={() => {
                  setExporting(true)
                  setExportError("")
                  void downloadDevelopment(id, load.version)
                    .catch((error: unknown) => setExportError(error instanceof Error ? error.message : "No se pudo exportar el código."))
                    .finally(() => setExporting(false))
                }}
              >
                {exporting ? "Exportando…" : "Exportar el código"}
              </button>
            </div>
            {exportError && <p className="form-error">{exportError}</p>}
            <iframe className="vista-frame" title={`Inicio de ${load.name}`} sandbox="allow-scripts allow-forms" srcDoc={load.html} />
          </>
        )}
      </AppShell>
    </div>
  )
}
