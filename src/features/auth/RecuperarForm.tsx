import type { FormEvent } from "react"
import { goTo } from "../../shared/routing/views"
import { AuthLayout } from "./AuthLayout"

export function RecuperarForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goTo("login")
  }

  return (
    <AuthLayout
      quote={
        <>
          <b>Nada se pierde.</b>Tus proyectos siguen guardados mientras vuelves.
        </>
      }
    >
      <a className="back" href="#login">
        ← Volver a iniciar sesión
      </a>
      <h1>Recupera tu acceso</h1>
      <p className="muted">Te enviaremos un enlace para crear una contraseña nueva.</p>
      <form onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="recuperar-email">Correo</label>
          <input id="recuperar-email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
        </div>
        <button className="btn btn--primary" type="submit">
          Enviar enlace <span className="arr" aria-hidden="true">→</span>
        </button>
      </form>
    </AuthLayout>
  )
}
