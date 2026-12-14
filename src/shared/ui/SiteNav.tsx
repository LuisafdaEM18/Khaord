import { useSession } from "../api/session"
import { Mark } from "./Mark"

/** `term` is the terminal theme used on Inicio and Cómo funciona: adds the version tag. */
export function SiteNav({ current, variant }: { current: "inicio" | "como-funciona"; variant?: "term" }) {
  const term = variant === "term"
  const session = useSession()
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
          <a className="link" href="#como-funciona" aria-current={current === "como-funciona" ? "page" : undefined}>
            Cómo funciona
          </a>
          {session ? (
            <a className="btn btn--primary btn--small" href="#proyectos">
              Mis proyectos
            </a>
          ) : (
            <>
              <a className="btn btn--line btn--small" href="#login">
                Iniciar sesión
              </a>
              <a className="btn btn--primary btn--small" href="#registro">
                Crear cuenta
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
