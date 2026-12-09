import type { ReactNode } from "react"
import "./StageCards.css"

const ico = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

const Check = () => (
  <svg {...ico} className="sc-check">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

type Stage = { n: string; title: string; status: string; tone: "done" | "running" | "ready"; icon: ReactNode; body: ReactNode }

const TABLES: { name: string; cols: string[] }[] = [
  { name: "users", cols: ["id", "name", "elo"] },
  { name: "tournaments", cols: ["id", "court_id", "format"] },
  { name: "matches", cols: ["id", "round", "score"] },
  { name: "courts", cols: ["id", "club_id", "slot"] },
]

const STAGES: Stage[] = [
  {
    n: "01",
    title: "Requisitos fijados y aprobación",
    status: "Completado",
    tone: "done",
    icon: (
      <svg {...ico}>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V3h6v1M9 11h6M9 15h4" />
      </svg>
    ),
    body: (
      <>
        <div className="sc-panel">
          <h4>Especificación de alcance</h4>
          <ul className="sc-list">
            <li>
              <Check />
              Gestión de torneos (eliminatorias y round robin)
            </li>
            <li>
              <Check />
              Reserva de canchas en tiempo real
            </li>
            <li>
              <Check />
              Sistema de ranking ELO deportivo
            </li>
          </ul>
          <div className="sc-approved">
            <span>
              <Check />
              Requisitos aprobados por el usuario
            </span>
            <small>10:42 a. m.</small>
          </div>
        </div>
      </>
    ),
  },
  {
    n: "02",
    title: "Arquitectura y esquema de datos",
    status: "En curso",
    tone: "running",
    icon: (
      <svg {...ico}>
        <circle cx="6" cy="6" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
        <path d="M8.5 6H13a3 3 0 0 1 3 3v6.5" />
      </svg>
    ),
    body: (
      <div className="sc-panel">
        <h4>Modelo de datos y APIs</h4>
        <div className="sc-er">
          {TABLES.map((t) => (
            <div key={t.name} className="sc-table">
              <b>{t.name}</b>
              {t.cols.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          ))}
        </div>
        <div className="sc-api">
          <div>
            <h5>API (REST)</h5>
            <p className="sc-mono">
              <span className="sc-get">GET</span> /api/tournaments
            </p>
            <p className="sc-mono">
              <span className="sc-post">POST</span> /api/bookings
            </p>
          </div>
          <div className="sc-progress">
            <span>Generando esquema relacional…</span>
            <span className="sc-bar">
              <span style={{ width: "72%" }} />
            </span>
            <small>72%</small>
          </div>
        </div>
      </div>
    ),
  },
  {
    n: "03",
    title: "App funcional y código",
    status: "Lista para producción",
    tone: "ready",
    icon: (
      <svg {...ico}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
      </svg>
    ),
    body: (
      <>
        <div className="sc-browser">
          <div className="sc-browser-bar">
            <i />
            <i />
            <i />
            <span>localhost:5200/torneos-padel</span>
          </div>
          <div className="sc-app">
            <div className="sc-app-head">
              <b>Torneos</b>
              <span>Crear torneo</span>
            </div>
            <div className="sc-app-cols">
              <div>
                <small>Cuadro</small>
                <svg className="sc-bracket" viewBox="0 0 60 48" aria-hidden="true">
                  <path d="M2 6h14v12h10M2 30h14V18M26 18h10v12h10M2 42h14V30M36 30h20" />
                </svg>
              </div>
              <div>
                <small>Próximos partidos</small>
                <p className="sc-match">
                  Pareja A vs B <em>Pista 2</em>
                </p>
                <p className="sc-match">
                  Pareja C vs D <em className="sc-live">En juego</em>
                </p>
              </div>
              <div>
                <small>Canchas</small>
                <div className="sc-courts">
                  <i />
                  <i className="on" />
                  <i />
                  <i className="on" />
                </div>
              </div>
            </div>
          </div>
          <p className="sc-snippet sc-mono">
            <span className="sc-kw">export const</span> <span className="sc-fn">TournamentManager</span> = () =&gt; {"{"}
            <br />
            &nbsp;&nbsp;...
          </p>
        </div>
        <div className="sc-tags">
          <span className="sc-tag sc-tag--ok">
            <Check />
            QA PASSED
          </span>
          <span className="sc-tag">0 errores</span>
          <span className="sc-tag">100% local con Ollama</span>
        </div>
      </>
    ),
  },
]

/** One example project, shown as what exists after each stage, joined by the same travelling lights as the steps. */
export function StageCards() {
  return (
    <div className="sc">
      <div className="sc-idea">
        <p className="sc-idea-text">
          <span className="sc-prompt" aria-hidden="true">
            &gt;_
          </span>
          <span>
            <span className="sc-key">idea&gt;</span> "Quiero una app para organizar torneos de pádel con ranking, reserva de
            canchas y gestión de jugadores"
          </span>
        </p>
        <p className="sc-idea-meta">
          <span>[✓] Idea procesada</span>
          <span>5 agentes coordinados</span>
          <span>Ollama local (Llama-3)</span>
        </p>
      </div>

      <ol className="sc-row">
        {STAGES.map((stage, i) => (
          <li key={stage.n} className={`sc-item is-${stage.tone}`}>
            <article className="sc-card">
              <header className="sc-head">
                <span className="sc-ico">{stage.icon}</span>
                <h3>
                  <span className="sc-n">{stage.n}.</span> {stage.title}
                </h3>
                <span className="sc-status">{stage.status}</span>
              </header>
              <div className="sc-body">
                {stage.body}
              </div>
            </article>
            {i < STAGES.length - 1 && (
              <span className={`sc-link sc-link--${stage.tone}`} aria-hidden="true">
                <span className="sc-light" />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
