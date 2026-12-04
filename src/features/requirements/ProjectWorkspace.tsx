import { useEffect } from "react"

const LOG = [
  { className: "m", text: "14:02:07 idea recibida (112 caracteres)" },
  { className: "a", text: "14:02:08 requisitos: leyendo la idea" },
  { className: "", text: "14:02:11 detectado: torneos, parejas, ranking" },
  { className: "g", text: "14:02:13 REQ 01 redactado" },
  { className: "g", text: "14:02:15 REQ 02 redactado" },
  { className: "a", text: "14:02:16 falta un dato: ¿cuentas o enlace?" },
  { className: "m", text: "14:02:16 esperando tu respuesta" },
]

const PHASES = ["1. Idea", "2. Requisitos", "3. Investigación", "4. Arquitectura", "5. Desarrollo", "6. QA"]

export function ProjectWorkspace({ shown }: { shown: boolean }) {
  useEffect(() => {
    const log = document.getElementById("log")
    if (!log || !shown) return
    const lines = [...log.querySelectorAll("div")]
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      lines.forEach((line) => line.classList.add("in"))
      return
    }

    let alive = true
    const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))
    const play = async () => {
      lines.forEach((line) => line.classList.remove("in"))
      await wait(400)
      for (const line of lines) {
        if (!alive) return
        line.classList.add("in")
        await wait(520)
      }
    }
    void play()
    return () => {
      alive = false
    }
  }, [shown])

  return (
    <>
      <a className="back" href="#proyectos">
        ← Mis proyectos
      </a>
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Torneos de pádel</h1>
          <p className="muted">Responde al agente y aprueba cada requisito antes de seguir.</p>
        </div>
        <span className="state st-live">Esperando tu respuesta</span>
      </div>
      <div className="steps" aria-label="Fases del proyecto">
        {PHASES.map((phase) => {
          const className = phase.startsWith("1") ? "done" : phase.startsWith("2") ? "on" : undefined
          return (
            <span key={phase} className={className}>
              {phase}
            </span>
          )
        })}
      </div>
      <div className="app">
        <div className="app-bar">
          <span>
            <b>Torneos de pádel</b>, requisitos
          </span>
          <span>Fase 2 de 6</span>
        </div>
        <div className="app-body detail">
          <div>
            <div className="q">
              <div className="who">
                <span className="spin" style={{ display: "inline-block", color: "var(--accent)" }} />
                El agente de requisitos pregunta
              </div>
              <p className="t">¿Tus amigos necesitan crear una cuenta, o entran al torneo con un enlace?</p>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                }}
              >
                <label htmlFor="ans" className="skip" style={{ position: "absolute", left: -9999 }}>
                  Tu respuesta
                </label>
                <input className="input" id="ans" placeholder="Con un enlace basta" />
                <button className="btn btn--primary btn--small" type="submit">
                  Responder
                </button>
              </form>
            </div>
            <div className="req" style={{ marginTop: 12 }}>
              <span className="id">REQ 01</span>
              <div>
                <h3>Crear un torneo</h3>
                <p className="muted" style={{ fontSize: ".9rem" }}>
                  Nombre, fechas, formato y número de parejas.
                </p>
              </div>
              <span className="ok-tag">Aprobado</span>
            </div>
            <div className="req">
              <span className="id">REQ 02</span>
              <div>
                <h3>Ranking de parejas</h3>
                <p className="muted" style={{ fontSize: ".9rem" }}>
                  Se actualiza solo con cada resultado.
                </p>
                <div className="acts">
                  <button className="btn btn--ok btn--small" type="button">
                    Aprobar
                  </button>
                  <button className="btn btn--line btn--small" type="button">
                    Editar
                  </button>
                  <button className="btn btn--line btn--small" type="button" style={{ color: "var(--muted)" }}>
                    Rechazar
                  </button>
                </div>
              </div>
              <span className="mono muted">media</span>
            </div>
          </div>
          <div className="log" id="log" aria-label="Registro del agente en vivo">
            {LOG.map((line) => (
              <div key={line.text} className={line.className || undefined}>
                {line.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
