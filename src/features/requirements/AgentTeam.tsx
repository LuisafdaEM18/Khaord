import type { ReactNode } from "react"

const AGENTS: { n: string; title: string; body: string; tag: string; live?: boolean; icon: ReactNode }[] = [
  {
    n: "01",
    title: "Requisitos",
    body: "Lee tu idea, pregunta lo que falta y redacta qué debe hacer la app.",
    tag: "Trabajando ahora",
    live: true,
    icon: (
      <svg className="i-write" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="7" y="5" width="18" height="23" rx="2.5" />
        <path d="M12 5V3.5h8V5" />
        <path className="ln" d="M11 12h10" />
        <path className="ln" d="M11 17h10" />
        <path className="ln" d="M11 22h6" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Investigación",
    body: "Busca cómo resuelven lo mismo otras apps.",
    tag: "Después del MVP",
    icon: (
      <svg className="i-scan" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="8" cy="22" r="1.2" />
        <circle cx="23" cy="9" r="1.2" />
        <circle cx="25" cy="24" r="1.2" />
        <g className="lens">
          <circle cx="14" cy="14" r="6.5" />
          <path d="M19 19l5.5 5.5" />
        </g>
      </svg>
    ),
  },
  {
    n: "03",
    title: "Arquitectura",
    body: "Elige pantallas, datos y piezas técnicas.",
    tag: "Después del MVP",
    icon: (
      <svg className="i-stack" viewBox="0 0 32 32" aria-hidden="true">
        <path className="l1" d="M16 5l11 5.5-11 5.5L5 10.5z" />
        <path className="l2" d="M5 16l11 5.5L27 16" />
        <path className="l3" d="M5 21.5l11 5.5 11-5.5" />
      </svg>
    ),
  },
  {
    n: "04",
    title: "Desarrollo",
    body: "Escribe el código de cada pantalla.",
    tag: "Después del MVP",
    icon: (
      <svg className="i-code" viewBox="0 0 32 32" aria-hidden="true">
        <path className="br" d="M11 9l-7 7 7 7" />
        <path className="br2" d="M21 9l7 7-7 7" />
        <path className="cur" d="M16 11v10" />
      </svg>
    ),
  },
  {
    n: "05",
    title: "QA",
    body: "Prueba la app antes de entregártela.",
    tag: "Después del MVP",
    icon: (
      <svg className="i-shield" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 4l10 4v7c0 6.5-4.3 11-10 13-5.7-2-10-6.5-10-13V8z" />
        <path className="ck" d="M11.5 16.5l3.2 3.2 6-6.4" />
      </svg>
    ),
  },
]

export function AgentTeam() {
  return (
    <div className="team">
      {AGENTS.map((agent) => (
        <article key={agent.n} className={agent.live ? "agent live" : "agent"} tabIndex={0}>
          <span className="ico">{agent.icon}</span>
          <span className="n">{agent.n}</span>
          <h3>{agent.title}</h3>
          <p>{agent.body}</p>
          <span className="tag">{agent.tag}</span>
        </article>
      ))}
    </div>
  )
}
