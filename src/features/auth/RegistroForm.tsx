import type { FormEvent } from "react"
import { goTo } from "../../shared/routing/views"
import { AuthLayout } from "./AuthLayout"

export function RegistroForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goTo("nuevo-proyecto")
  }

  return (
    <AuthLayout
      quote={
        <>
          <b>Cinco agentes, una sola app.</b>Requisitos, investigación, arquitectura, desarrollo y QA.
        </>
      }
    >
      <h1>Crea tu cuenta</h1>
      <p className="muted">Después solo necesitas una frase para empezar.</p>
      <form onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="registro-name">Nombre</label>
          <input id="registro-name" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="registro-email">Correo</label>
          <input id="registro-email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
        </div>
        <div className="field">
          <label htmlFor="registro-pw">Contraseña</label>
          <input
            id="registro-pw"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            aria-describedby="registro-pw-h"
          />
          <p className="h" id="registro-pw-h">
            Ocho caracteres o más.
          </p>
        </div>
        <button className="btn btn--primary" type="submit">
          Crear cuenta <span className="arr" aria-hidden="true">→</span>
        </button>
      </form>
      <p className="switch">
        ¿Ya tienes cuenta?{" "}
        <a className="link" href="#login">
          Inicia sesión
        </a>
      </p>
    </AuthLayout>
  )
}
