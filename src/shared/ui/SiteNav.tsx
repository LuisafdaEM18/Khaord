import { Mark } from "./Mark"

export function SiteNav({ current }: { current: "inicio" | "agentes" }) {
  return (
    <header className="nav">
      <div className="wrap">
        <Mark />
        <nav className="nav-links" aria-label="Principal">
          <a className="link" href="#inicio" aria-current={current === "inicio" ? "page" : undefined}>
            Inicio
          </a>
          <a className="link" href="#agentes" aria-current={current === "agentes" ? "page" : undefined}>
            Agentes
          </a>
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
