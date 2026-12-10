import { useState, type FormEvent } from "react"
import { goTo } from "../../shared/routing/views"
import { logIn } from "./api"

export function LoginForm() {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSending(true)
    setError("")
    try {
      await logIn(String(data.get("email")), String(data.get("password")), data.get("remember") === "on")
      goTo("proyectos")
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pudimos iniciar sesión.")
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="login-email">Correo</label>
        <input id="login-email" name="email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
      </div>
      <div className="field">
        <label htmlFor="login-pw">Contraseña</label>
        <input id="login-pw" name="password" type="password" autoComplete="current-password" required />
      </div>
      <div className="row-between">
        <label className="check">
          <input type="checkbox" name="remember" defaultChecked /> Recordarme
        </label>
        <a className="link" href="#recuperar">
          ¿Olvidaste tu contraseña?
        </a>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn--primary" type="submit" disabled={sending} aria-busy={sending || undefined}>
        {sending ? "Entrando…" : "Iniciar sesión"} <span className="arr" aria-hidden="true">→</span>
      </button>
      <p className="switch">
        ¿No tienes cuenta?{" "}
        <a className="link" href="#registro">
          Crea una
        </a>
      </p>
    </form>
  )
}
