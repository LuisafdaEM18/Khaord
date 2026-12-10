import type { FormEvent } from "react"
import { goTo } from "../../shared/routing/views"

export function RecuperarForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goTo("login")
  }

  return (
    <form onSubmit={onSubmit}>
      <a className="back" href="#login">
        ← Volver a iniciar sesión
      </a>
      <div className="field">
        <label htmlFor="recuperar-email">Correo</label>
        <input id="recuperar-email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
      </div>
      <button className="btn btn--primary" type="submit">
        Enviar enlace <span className="arr" aria-hidden="true">→</span>
      </button>
    </form>
  )
}
