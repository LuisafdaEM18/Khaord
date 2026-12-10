import type { FormEvent } from "react"
import { useRef, useState } from "react"
import { createProject } from "./api"

const EXAMPLES = [
  {
    label: "Torneos de pádel",
    text: "Una app para organizar torneos de pádel con mis amigos, que lleve el ranking sola y avise quién juega.",
  },
  {
    label: "Inventario de cafetería",
    text: "Una app para controlar el stock de una cafetería y avisar cuando haya que pedir a los proveedores.",
  },
  {
    label: "Blog de recetas",
    text: "Un blog de recetas donde pueda guardar mis platos con fotos y filtrar por ingredientes.",
  },
]

export function NewProjectForm() {
  const ideaRef = useRef<HTMLTextAreaElement>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setSending(true)
    setError("")
    try {
      const project = await createProject(String(data.get("name")), String(data.get("idea")))
      form.reset()
      location.hash = `proyecto/${project.id}`
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pudimos crear el proyecto.")
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <a className="back" href="#proyectos">
        ← Mis proyectos
      </a>
      <div className="idea-box">
        <h1>¿Qué app quieres construir?</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          Escríbelo como se lo contarías a un amigo. El agente de requisitos te preguntará lo que falte.
        </p>
        <form onSubmit={onSubmit} style={{ marginTop: 28 }}>
          <div className="field">
            <label htmlFor="pname">Nombre del proyecto</label>
            <input id="pname" name="name" required maxLength={200} placeholder="Torneos de pádel" />
          </div>
          <div className="field">
            <label htmlFor="idea">Tu idea</label>
            <textarea id="idea" name="idea" ref={ideaRef} required placeholder="Quiero una app para…" />
          </div>
          <p className="muted" style={{ fontSize: ".88rem" }}>
            Ideas de ejemplo:
          </p>
          <div className="examples">
            {EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => {
                  const idea = ideaRef.current
                  if (!idea) return
                  idea.value = example.text
                  idea.focus()
                }}
              >
                {example.label}
              </button>
            ))}
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn--primary" type="submit" disabled={sending} aria-busy={sending || undefined}>
            {sending ? "Creando el proyecto…" : "Enviar a los agentes"} <span className="arr" aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </>
  )
}
