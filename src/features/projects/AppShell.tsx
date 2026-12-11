import type { ReactNode } from "react"
import { clearSession, useSession } from "../../shared/api/session"
import { Mark } from "../../shared/ui/Mark"

type ShellCurrent = "proyectos" | "nuevo-proyecto"

const ITEMS: { href: string; label: string; current?: ShellCurrent; icon: ReactNode }[] = [
  {
    href: "#proyectos",
    label: "Mis proyectos",
    current: "proyectos",
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "#nuevo-proyecto",
    label: "Nuevo proyecto",
    current: "nuevo-proyecto",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
  {
    href: "#agentes",
    label: "Los agentes",
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="4" y="8" width="16" height="12" rx="3" />
        <path d="M12 4v4M9 14h.01M15 14h.01" />
      </svg>
    ),
  },
]

export function AppShell({ current, children }: { current?: ShellCurrent; children: ReactNode }) {
  const session = useSession()
  const name = session?.name ?? ""
  return (
    <div className="shell">
      <aside className="side" aria-label="Menú">
        <Mark />
        {ITEMS.map((item) => (
          <a
            key={item.href}
            className="item"
            href={item.href}
            aria-current={item.current && item.current === current ? "page" : undefined}
          >
            {item.icon}
            {item.label}
          </a>
        ))}
        <div className="user">
          <span className="avatar" aria-hidden="true">
            {name.charAt(0).toUpperCase()}
          </span>
          <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }} title={session?.email}>
            {name}
          </span>
          <a className="item" href="#inicio" aria-label="Cerrar sesión" style={{ padding: 6 }} onClick={() => clearSession()}>
            <svg viewBox="0 0 24 24">
              <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l5-5-5-5M15 12H3" />
            </svg>
          </a>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  )
}
