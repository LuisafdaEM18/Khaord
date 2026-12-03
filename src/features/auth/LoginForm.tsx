import type { FormEvent } from "react"
import { goTo } from "../../shared/routing/views"
import { AuthLayout } from "./AuthLayout"

export function LoginForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goTo("proyectos")
  }

  return (
    <AuthLayout
      quote={
        <>
          <b>Del caos a la creación.</b>Escribe una idea suelta; los agentes la ordenan contigo.
        </>
      }
    >
      <h1>Hola de nuevo</h1>
      <p className="muted">Tus agentes guardaron todo donde lo dejaste.</p>
      <form onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="login-email">Correo</label>
          <input id="login-email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
        </div>
        <div className="field">
          <label htmlFor="login-pw">Contraseña</label>
          <input id="login-pw" type="password" autoComplete="current-password" required />
        </div>
        <div className="row-between">
          <label className="check">
            <input type="checkbox" defaultChecked /> Recordarme
          </label>
          <a className="link" href="#recuperar">
            ¿Olvidaste tu contraseña?
          </a>
        </div>
        <button className="btn btn--primary" type="submit">
          Iniciar sesión <span className="arr" aria-hidden="true">→</span>
        </button>
      </form>
      <p className="switch">
        ¿No tienes cuenta?{" "}
        <a className="link" href="#registro">
          Crea una
        </a>
      </p>
    </AuthLayout>
  )
}
