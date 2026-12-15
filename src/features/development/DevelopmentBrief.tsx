import { useState, type FormEvent } from "react"
import { readBrief, saveBrief, type DevelopmentBrief } from "./brief"

const QUESTIONS: {
  id: keyof DevelopmentBrief
  legend: string
  hint: string
  options: [DevelopmentBrief[keyof DevelopmentBrief], string][]
}[] = [
  {
    id: "colors",
    legend: "¿Qué colores?",
    hint: "Fríos van al azul y al verde. Cálidos, al naranja y al rojo.",
    options: [
      ["frios", "Fríos"],
      ["calidos", "Cálidos"],
      ["agente", "Que el agente elija"],
    ],
  },
  {
    id: "look",
    legend: "¿Qué estética?",
    hint: "Es el carácter de las pantallas. Una sola.",
    options: [
      ["minimalista", "Minimalista"],
      ["futurista", "Futurista"],
      ["vintage", "Vintage"],
      ["pop", "Pop"],
      ["corporativa", "Corporativa"],
    ],
  },
  {
    id: "landing",
    legend: "¿Hace falta una página de presentación?",
    hint: "La primera pantalla, antes de entrar a la app.",
    options: [
      ["si", "Sí"],
      ["no", "No, entra directo"],
    ],
  },
  {
    id: "surface",
    legend: "¿Dónde se usa?",
    hint: "Web es el navegador. Móvil suma una app para el teléfono.",
    options: [
      ["web", "Solo web"],
      ["web-y-movil", "Web y móvil"],
    ],
  },
  {
    id: "theme",
    legend: "¿Clara u oscura?",
    hint: "El fondo general de las pantallas.",
    options: [
      ["clara", "Clara"],
      ["oscura", "Oscura"],
      ["agente", "Que el agente elija"],
    ],
  },
]

export function DevelopmentBrief({ projectId, onSaved }: { projectId: string; onSaved: () => void }) {
  const [brief, setBrief] = useState<Partial<DevelopmentBrief>>(() => readBrief(projectId) ?? {})
  const [saved, setSaved] = useState<string | null>(() => {
    const current = readBrief(projectId)
    return current ? JSON.stringify(current) : null
  })

  const ready = QUESTIONS.every((question) => brief[question.id])
  const snapshot = ready ? JSON.stringify(brief) : null
  const clean = snapshot !== null && snapshot === saved

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    const next = brief as DevelopmentBrief
    saveBrief(projectId, next)
    setSaved(JSON.stringify(next))
    onSaved()
  }

  return (
    <form className="ws-brief" onSubmit={submit}>
      <div className="ws-draft-head">
        <h2>Antes de programar</h2>
      </div>
      <p className="muted">El agente de desarrollo arma las vistas con estas respuestas. Son cinco, y se pueden cambiar.</p>
      {QUESTIONS.map((question) => (
        <fieldset key={question.id} className="ws-brief-q">
          <legend>{question.legend}</legend>
          <p>{question.hint}</p>
          <div className="ws-picks">
            {question.options.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={brief[question.id] === value}
                onClick={() => setBrief((current) => ({ ...current, [question.id]: value }))}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="ws-brief-actions">
        <button className="btn btn--primary btn--small" type="submit" disabled={!ready || clean}>
          {clean ? "Guardado" : "Guardar para el desarrollo"}
        </button>
        {clean && <p className="ws-brief-saved">Listo. El desarrollo usará estas preferencias.</p>}
      </div>
    </form>
  )
}
