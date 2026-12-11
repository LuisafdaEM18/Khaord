import type { ReactNode } from "react"
import { MODULE_GROUPS } from "./blueprint"

const ICONS: Record<string, ReactNode> = {
  auth: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19c1.2-2.6 3.2-4 6-4s4.8 1.4 6 4" />
    </svg>
  ),
  profile: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19c1.4-3 3.6-4.5 7-4.5S17.6 16 19 19" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  ),
  notify: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2H4.5L6 16z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 16.5 3.5 20 8 18h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v8.5z" />
    </svg>
  ),
  pay: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
    </svg>
  ),
  dashboard: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="4" rx="1.5" />
      <rect x="13" y="10" width="7" height="10" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
    </svg>
  ),
  pdf: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M14 3v6h6" />
    </svg>
  ),
  admin: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </svg>
  ),
}

export function ModuleBoard({ selected, onToggle }: { selected: readonly string[]; onToggle: (id: string) => void }) {
  const count = selected.length
  return (
    <div className="bp-card">
      <h2>Módulos y características clave</h2>
      <p className="bp-kicker">
        Activa lo que la app tiene que incluir. El agente de requisitos usa esta lista para armar el alcance.
      </p>
      <div className="bp-mods">
        {MODULE_GROUPS.map((group) => (
          <div key={group.id}>
            <h3>{group.label}</h3>
            <div className="bp-modlist">
              {group.items.map((item) => {
                const on = selected.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={on ? "bp-mod is-on" : "bp-mod"}
                    role="switch"
                    aria-checked={on}
                    onClick={() => onToggle(item.id)}
                  >
                    {ICONS[item.id]}
                    <span>{item.label}</span>
                    <span className="bp-switch" aria-hidden="true">
                      <i />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="bp-flow">
        <b>
          {count} {count === 1 ? "módulo seleccionado" : "módulos seleccionados"}
        </b>
        <span aria-hidden="true">→</span>
        <span className="bp-agt">[AGT-01] Analizando alcance</span>
      </p>
    </div>
  )
}
