import type { ReactNode } from "react"
import "./StepsTimeline.css"

/** Colour of the light travelling down to the next step: done, working, queued (same as the old console graph). */
type Flow = "done" | "running" | "queue"

type Step = { n: string; title: string; text: string; flow?: Flow; preview: ReactNode }

const check = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

const STEPS: Step[] = [
  {
    n: "01",
    title: "Escribes una frase",
    text: "Ingresa tu idea en lenguaje natural.",
    flow: "done",
    preview: (
      <div className="tl-card">
        <p className="tl-code">
          <span className="tl-key">idea&gt;</span> "quiero una app para organizar torneos de pádel con mi club, canchas y
          ranking"
        </p>
        <span className="tl-chip tl-chip--ok">{check}Idea registrada</span>
      </div>
    ),
  },
  {
    n: "02",
    title: "Fijas y apruebas requisitos",
    text: "El agente define el alcance y lo valida contigo.",
    flow: "running",
    preview: (
      <div className="tl-card">
        <ul className="tl-checks">
          <li>
            <span className="tl-box">{check}</span>Gestión de torneos (eliminatorias y ELO)
          </li>
          <li>
            <span className="tl-box">{check}</span>Reserva de canchas
          </li>
        </ul>
        <span className="tl-chip tl-chip--ok">Aprobar requisitos{check}</span>
      </div>
    ),
  },
  {
    n: "03",
    title: "Se diseña y construye",
    text: "Arquitectura, base de datos y generación de código.",
    flow: "queue",
    preview: (
      <div className="tl-card tl-card--build">
        <div className="tl-tables">
          <span>courts</span>
          <span>tournaments</span>
          <span>users</span>
        </div>
        <svg className="tl-wires" viewBox="0 0 40 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 10 H14 C22 10 22 30 30 30 H40 M0 30 H40 M0 50 H14 C22 50 22 30 30 30" />
        </svg>
        <div className="tl-build-out">
          <p className="tl-code">
            <span className="tl-kw">export const</span>
            <br />
            <span className="tl-fn">Tournaments</span> = () =&gt; ...
          </p>
        </div>
        <span className="tl-chip tl-chip--ok tl-chip--wide">{check}QA PASSED | 0 errores</span>
      </div>
    ),
  },
  {
    n: "04",
    title: "Corre en tu entorno",
    text: "Despliegue local y control total.",
    preview: (
      <div className="tl-card tl-card--shell">
        <p className="tl-code">
          ollama run llama3 | localhost:11434 <span className="tl-chip tl-chip--live">ACTIVO</span>
        </p>
        <p className="tl-code">
          git commit -m "app-v1.0" | push origin main <span className="tl-ok">[✓]</span>
        </p>
      </div>
    ),
  },
]

/** The four steps of a project, down a line whose lights travel from one step to the next. */
export function StepsTimeline() {
  return (
    <ol className="tl" aria-label="Pasos de un proyecto en KHAORD">
      {STEPS.map((step, i) => (
        <li key={step.n} className={`tl-step${i === STEPS.length - 1 ? " tl-step--last" : ""}`}>
          <div className="tl-rail" aria-hidden="true">
            <span className="tl-n">{step.n}</span>
            {step.flow && (
              <span className={`tl-line tl-line--${step.flow}`}>
                <span className="tl-light" />
              </span>
            )}
          </div>
          <div className="tl-text">
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
          <div className="tl-preview" aria-hidden="true">
            {step.preview}
          </div>
        </li>
      ))}
    </ol>
  )
}
