import { Mark } from "./Mark"

/** `term` is the terminal-style Inicio: adds the version tag and the Documentación and Precios links. */
export function SiteNav({ current, variant }: { current: "inicio" | "agentes"; variant?: "term" }) {
  const term = variant === "term"
  return (
    <header className="nav">
      <div className="wrap">
        <div className="nav-brand">
          <Mark />
          {term && <span className="nav-version">v0.4.2-beta</span>}
        </div>
        <nav className="nav-links" aria-label="Principal">
          <a className="link" href="#inicio" aria-current={current === "inicio" ? "page" : undefined}>
            Inicio
          </a>
          <a className="link" href="#agentes" aria-current={current === "agentes" ? "page" : undefined}>
            Agentes
          </a>
          {term && (
            <>
              {/* Placeholders until these pages exist */}
              <a className="link" href="#inicio">
                Documentación
              </a>
              <a className="link" href="#inicio">
                Precios
              </a>
            </>
          )}
          <a className="btn btn--line btn--small" href="#login">
            Iniciar sesión
          </a>
          <a className="btn btn--primary btn--small" href="#registro">
            Crear cuenta
          </a>
        </nav>
      </div>
    </header>
  )
}
