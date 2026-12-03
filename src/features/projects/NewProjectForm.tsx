import type { FormEvent } from "react"
import { useRef } from "react"
import { goTo } from "../../shared/routing/views"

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

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goTo("proyecto")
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
            <input id="pname" required placeholder="Torneos de pádel" />
          </div>
          <div className="field">
            <label htmlFor="idea">Tu idea</label>
            <textarea id="idea" ref={ideaRef} required placeholder="Quiero una app para…" />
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
          <button className="btn btn--primary" type="submit">
            Enviar a los agentes <span className="arr" aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </>
  )
}
