import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { deleteProject, renameProject, type Project } from "./api"
import "./ProjectActions.css"

type Mode = "idle" | "rename" | "delete"

const ico = {
  viewBox: "0 0 24 24",
  className: "btn-ico",
  "aria-hidden": true,
} as const

/** Rename and delete, next to the project's title. Deleting asks first: it can't be undone. */
export function ProjectActions({
  project,
  onRenamed,
}: {
  project: { id: string; name: string }
  onRenamed: (project: Project) => void
}) {
  const [mode, setMode] = useState<Mode>("idle")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const dialog = useRef<HTMLDialogElement>(null)
  const renameButton = useRef<HTMLButtonElement>(null)
  const ids = { name: useId(), title: useId(), desc: useId() }

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (mode === "delete" && !element.open) element.showModal()
    if (mode !== "delete" && element.open) element.close()
  }, [mode])

  const close = (focusRename = false) => {
    setMode("idle")
    setError("")
    if (focusRename) requestAnimationFrame(() => renameButton.current?.focus())
  }

  async function onRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim()
    if (!name) {
      setError("Escribe un nombre para el proyecto.")
      return
    }
    if (name === project.name) {
      close(true)
      return
    }
    setSending(true)
    setError("")
    try {
      onRenamed(await renameProject(project.id, name))
      close(true)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pudimos cambiar el nombre.")
    } finally {
      setSending(false)
    }
  }

  async function onDelete() {
    setSending(true)
    setError("")
    try {
      await deleteProject(project.id)
      dialog.current?.close()
      location.hash = "proyectos"
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pudimos eliminar el proyecto.")
      setSending(false)
    }
  }

  if (mode === "rename") {
    return (
      <form className="pa-rename" onSubmit={onRename} noValidate>
        <label className="pa-label" htmlFor={ids.name}>
          Nombre del proyecto
        </label>
        <div className="pa-row">
          <input
            id={ids.name}
            name="name"
            className="input"
            defaultValue={project.name}
            maxLength={200}
            autoComplete="off"
            autoFocus
            aria-invalid={error ? true : undefined}
            onKeyDown={(event) => event.key === "Escape" && close(true)}
          />
          <button className="btn btn--primary btn--small" type="submit" disabled={sending}>
            {sending ? "Guardando…" : "Guardar"}
          </button>
          <button className="btn btn--line btn--small" type="button" onClick={() => close(true)} disabled={sending}>
            Cancelar
          </button>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
    )
  }

  return (
    <div className="pa">
      <button ref={renameButton} className="btn btn--line btn--small" type="button" onClick={() => setMode("rename")}>
        <svg {...ico}>
          <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
        </svg>
        Renombrar
      </button>
      <button className="btn btn--line btn--small pa-danger" type="button" onClick={() => setMode("delete")}>
        <svg {...ico}>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
        Eliminar
      </button>

      <dialog
        ref={dialog}
        className="pa-dialog"
        aria-labelledby={ids.title}
        aria-describedby={ids.desc}
        onCancel={(event) => sending && event.preventDefault()}
        onClose={() => mode === "delete" && close()}
        onClick={(event) => event.target === event.currentTarget && !sending && close()}
      >
        <div className="pa-dialog-body">
          <h2 id={ids.title}>¿Eliminar «{project.name}»?</h2>
          <p id={ids.desc} className="muted">
            Se borran también la idea, las preguntas del agente y los requisitos. No se puede deshacer.
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="pa-dialog-actions">
            <button className="btn btn--line btn--small" type="button" onClick={() => close()} disabled={sending} autoFocus>
              Cancelar
            </button>
            <button className="btn btn--small pa-confirm" type="button" onClick={onDelete} disabled={sending}>
              {sending ? "Eliminando…" : "Eliminar proyecto"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
