import { useEffect, useState, type ReactNode } from "react"
import "./OrchestratorTerminal.css"

const IDEA = "quiero una app para organizar torneos de pádel con mi club, gestión de canchas y ranking"

type CardState = "done" | "running" | "queue" | "next"

const STATUS_LABEL: Record<CardState, string> = {
  done: "Completed",
  running: "Running",
  queue: "Queue/Ready",
  next: "Next",
}

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

type Agent = { name: string; note?: string; icon: ReactNode; x: number; path: string }

/** x is the card's centre in graph units (0–640); `path` runs from the orchestrator to the card's top. */
const AGENTS: Agent[] = [
  {
    name: "Requisitos",
    note: "Casos de uso y alcance definidos",
    x: 89,
    path: "M320 64 C320 104 89 86 89 123",
    icon: (
      <svg {...svg}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M8.5 12.3l2.4 2.4 4.6-5" />
      </svg>
    ),
  },
  {
    name: "Investigación",
    note: "Analizando APIs de pádel y reglas de ranking",
    x: 243,
    path: "M320 64 C320 100 243 92 243 123",
    icon: (
      <svg {...svg}>
        <circle cx="11" cy="11" r="6" />
        <path d="M15.5 15.5L20 20" />
      </svg>
    ),
  },
  {
    name: "Arquitectura",
    note: "Base de datos, esquema relacional Postgres",
    x: 397,
    path: "M320 64 C320 100 397 92 397 123",
    icon: (
      <svg {...svg}>
        <ellipse cx="12" cy="6" rx="7" ry="2.8" />
        <path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
      </svg>
    ),
  },
  {
    name: "Código & QA",
    x: 551,
    path: "M320 64 C320 104 551 86 551 123",
    icon: (
      <svg {...svg}>
        <path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5" />
      </svg>
    ),
  },
]

type Phase = { orch: string; cards: CardState[]; logs: number }

/** Typing first, then two steps of work. The last one is the still frame shown with reduced motion. */
const TYPING: Phase = { orch: "Idle", cards: ["next", "next", "next", "next"], logs: 0 }
const PHASES: Phase[] = [
  { orch: "Active", cards: ["running", "queue", "next", "next"], logs: 2 },
  { orch: "Active", cards: ["done", "running", "queue", "next"], logs: 4 },
]

const LOGS: { at: string; tag: string; tone: "info" | "ok"; text: string }[] = [
  { at: "02:54:12", tag: "INFO", tone: "info", text: "Iniciando orquestador de agentes KHAORD..." },
  { at: "02:55:01", tag: "REQUISITOS", tone: "ok", text: "Generando historias de usuario para torneo_padel_v1" },
  { at: "02:56:45", tag: "INVESTIGACIÓN", tone: "info", text: "Buscando modelos de ranking ELO deportivos..." },
  { at: "02:57:12", tag: "EXEC", tone: "info", text: "Orquestando agentes con 5 núcleos locales [Ollama/Llama-3]..." },
]

function useReducedMotion() {
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  return reduce
}

export function OrchestratorTerminal() {
  const reduce = useReducedMotion()
  const still = PHASES[PHASES.length - 1]
  const [typed, setTyped] = useState(reduce ? IDEA.length : 0)
  const [phase, setPhase] = useState<Phase>(reduce ? still : TYPING)
  const [seconds, setSeconds] = useState(177)

  useEffect(() => {
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(t)
  }, [])

  useEffect(() => {
    if (reduce) return
    let alive = true
    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => alive && fn(), ms))

    const cycle = () => {
      setPhase(TYPING)
      setTyped(0)
      let i = 0
      const type = () => {
        i += 1
        setTyped(i)
        if (i < IDEA.length) later(26, type)
        else {
          later(500, () => setPhase(PHASES[0]))
          later(2900, () => setPhase(PHASES[1]))
          later(9500, cycle)
        }
      }
      later(400, type)
    }
    cycle()
    return () => {
      alive = false
      timers.forEach(window.clearTimeout)
    }
  }, [reduce])

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`
  const working = phase !== TYPING

  return (
    <div className="term" role="img" aria-label="Una idea entra al orquestador, que reparte el trabajo entre los agentes de requisitos, investigación, arquitectura y código">
      <div className="term-tabs" aria-hidden="true">
        <span className="term-tab on">
          <span className="term-tab-ico">&gt;_</span>khaord-orquestador.sh
        </span>
        <span className="term-tab">
          <span className="term-tab-ico">{"{}"}</span>grafico-agentes.json
        </span>
        <span className="term-tab">
          <svg {...svg} className="term-tab-svg">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5M9 13h6M9 17h6" />
          </svg>
          logs_en_vivo.log
        </span>
      </div>

      <div className="term-body" aria-hidden="true">
        <div className="term-idea">
          <p>
            <span className="term-key">idea&gt;</span> "{IDEA.slice(0, typed)}
            {typed >= IDEA.length && '"'}
            {typed < IDEA.length && <span className="term-caret" />}
          </p>
          <p className="term-state">
            <span className={working ? "dot dot--ok" : "dot"} />
            {working ? "PROCESANDO" : "ESPERANDO"} • {clock}
          </p>
        </div>

        <div className="graph">
          <svg className="graph-lines" viewBox="0 0 640 232" preserveAspectRatio="none">
            {AGENTS.map((a, i) => {
              const state = phase.cards[i]
              const live = working && (state === "done" || state === "running")
              return (
                <g key={a.name} className={`edge edge--${state}`}>
                  <path d={a.path} vectorEffect="non-scaling-stroke" />
                  {live && !reduce && (
                    <circle r="2.6" className="edge-dot">
                      <animateMotion dur={state === "running" ? "1.6s" : "2.4s"} repeatCount="indefinite" path={a.path} />
                    </circle>
                  )}
                </g>
              )
            })}
          </svg>

          <div className={working ? "gnode gnode--orch on" : "gnode gnode--orch"}>
            <span className="gnode-ico">
              <svg {...svg}>
                <circle cx="12" cy="12" r="8.5" />
                <path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17" />
              </svg>
            </span>
            <span>
              <b>Orquestador</b>
              <small>{phase.orch}</small>
            </span>
            <span className="port port--out" />
          </div>

          {AGENTS.map((a, i) => {
            const state = phase.cards[i]
            return (
              <div
                key={a.name}
                className={`gnode gnode--agent is-${state}${a.note ? "" : " gnode--slim"}`}
                style={{ left: `${(a.x / 640) * 100}%` }}
              >
                <span className="port port--in" />
                <div className="gnode-head">
                  <span className="gnode-ico">{a.icon}</span>
                  <span>
                    <b>{a.name}</b>
                    <small>{STATUS_LABEL[state]}</small>
                  </span>
                </div>
                {a.note && <p className="gnode-note">{a.note}</p>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="term-log" aria-hidden="true">
        {LOGS.slice(0, phase.logs).map((l) => (
          <p key={l.at} className="term-line">
            <span className="term-at">[{l.at}]</span> <span className={`term-tag term-tag--${l.tone}`}>{l.tag}:</span>{" "}
            {l.text}
          </p>
        ))}
        <p className="term-line term-prompt">
          khaord@agent-cloud:~$<span className="term-caret term-caret--block" />
        </p>
      </div>
    </div>
  )
}
