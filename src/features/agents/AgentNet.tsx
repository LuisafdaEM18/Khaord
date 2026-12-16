import { useState } from "react"
import { AgentDetailPanel } from "./AgentDetailPanel"
import { AgentIllustration } from "./AgentIllustration"
import { AGENTS, STATUS_LABEL } from "./agents"
import "./AgentNet.css"

/** Centers of the five agents on the network stage, in percent. */
const PLACE: Record<string, { x: number; y: number }> = {
  requisitos: { x: 20, y: 50 },
  investigacion: { x: 42, y: 22 },
  arquitectura: { x: 42, y: 76 },
  desarrollo: { x: 64, y: 48 },
  qa: { x: 84, y: 28 },
}

const LINKS: [string, string][] = [
  ["requisitos", "investigacion"],
  ["requisitos", "arquitectura"],
  ["investigacion", "arquitectura"],
  ["investigacion", "desarrollo"],
  ["arquitectura", "desarrollo"],
  ["desarrollo", "qa"],
]

const available = AGENTS.filter((agent) => agent.status === "available").length

export function AgentNet() {
  const [slug, setSlug] = useState<string | null>(null)

  return (
    <section className="net" aria-labelledby="agentes-title">
      <div className="page-head">
        <div>
          <h1 id="agentes-title">Los agentes</h1>
          <p className="muted">
            {available === AGENTS.length
              ? "Los cinco están disponibles. Toca un nodo para ver su rol."
              : `${available} ${available === 1 ? "disponible" : "disponibles"} ahora, ${AGENTS.length - available} después del MVP. Toca un nodo para ver su rol.`}
          </p>
        </div>
      </div>

      <div className="net-stage">
        <svg className="net-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {LINKS.map(([from, to]) => {
            const a = PLACE[from]
            const b = PLACE[to]
            return <line key={`${from}-${to}`} className="net-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          })}
          {Object.values(PLACE).map((point) => (
            <circle key={`${point.x}-${point.y}`} className="net-joint" cx={point.x} cy={point.y} r="0.7" />
          ))}
        </svg>

        {AGENTS.map((agent) => {
          const place = PLACE[agent.slug]
          return (
            <button
              key={agent.id}
              type="button"
              className={`net-node${agent.status === "available" ? " is-live" : ""}`}
              style={{ left: `${place.x}%`, top: `${place.y}%` }}
              aria-haspopup="dialog"
              aria-expanded={slug === agent.slug}
              onClick={() => setSlug(agent.slug)}
            >
              <AgentIllustration id={agent.art} />
              <span className="net-id">[{agent.id}]</span>
              <strong>{agent.name}</strong>
              <span className="net-role">{agent.role}</span>
              <span className={`net-status is-${agent.status}`}>{STATUS_LABEL[agent.status]}</span>
            </button>
          )
        })}
      </div>

      <AgentDetailPanel
        variant="dialog"
        slug={slug}
        onClose={() => setSlug(null)}
        onNavigate={setSlug}
      />
    </section>
  )
}
