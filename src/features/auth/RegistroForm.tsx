import { useState, type FormEvent } from "react"
import { goTo } from "../../shared/routing/views"
import { signUp } from "./api"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegistroForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [show, setShow] = useState(false)
  const [rulesOpen, setRulesOpen] = useState(false)
  const [touched, setTouched] = useState({ name: false, email: false, confirm: false })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")

  const nameOk = name.trim().length > 0
  const emailOk = EMAIL.test(email.trim())
  const rules = {
    length: password.length >= 8,
    letter: /\p{L}/u.test(password),
    number: /\d/.test(password),
    special: /[^\p{L}\p{N}\s]/u.test(password),
  }
  const showRules = rulesOpen || password.length > 0
  const passwordOk = rules.length && rules.letter && rules.number && rules.special
  const confirmOk = confirm.length > 0 && confirm === password
  const ready = nameOk && emailOk && passwordOk && confirmOk

  function touch(field: keyof typeof touched) {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ name: true, email: true, confirm: true })
    if (!ready || sending) return
    setSending(true)
    setError("")
    try {
      await signUp(name, email, password)
      goTo("nuevo-proyecto")
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pudimos crear la cuenta.")
    } finally {
      setSending(false)
    }
  }

  const nameError = touched.name && !nameOk ? "Escribe tu nombre." : ""
  const emailError =
    touched.email && !emailOk
      ? email.trim().length === 0
        ? "Escribe tu correo."
        : "Escribe un correo como nombre@dominio.com."
      : ""
  const confirmError =
    touched.confirm && !confirmOk
      ? confirm.length === 0
        ? "Vuelve a escribir la contraseña."
        : "Las contraseñas no coinciden."
      : ""

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="registro-name">Nombre</label>
        <input
          id="registro-name"
          autoComplete="name"
          required
          value={name}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? "registro-name-e" : undefined}
          onBlur={() => touch("name")}
          onChange={(event) => setName(event.target.value)}
        />
        {nameError && (
          <p className="e" id="registro-name-e">
            {nameError}
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor="registro-email">Correo</label>
        <input
          id="registro-email"
          type="email"
          autoComplete="email"
          required
          spellCheck={false}
          placeholder="tu@correo.com"
          value={email}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "registro-email-e" : undefined}
          onBlur={() => touch("email")}
          onChange={(event) => setEmail(event.target.value)}
        />
        {emailError && (
          <p className="e" id="registro-email-e">
            {emailError}
          </p>
        )}
      </div>
      <div className="field">
        <div className="field-head">
          <label htmlFor="registro-pw">Contraseña</label>
          <button
            className="pw-toggle"
            type="button"
            aria-pressed={show}
            aria-controls="registro-pw registro-pw2"
            onClick={() => setShow((current) => !current)}
          >
            {show ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        <input
          id="registro-pw"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          value={password}
          aria-describedby={showRules ? "registro-pw-rules" : undefined}
          onFocus={() => setRulesOpen(true)}
          onClick={() => setRulesOpen(true)}
          onChange={(event) => setPassword(event.target.value)}
        />
        {showRules && (
          <ul className="pw-rules" id="registro-pw-rules">
            <li className={rules.length ? "is-met" : undefined}>8 caracteres o más</li>
            <li className={rules.letter ? "is-met" : undefined}>Una letra</li>
            <li className={rules.number ? "is-met" : undefined}>Un número</li>
            <li className={rules.special ? "is-met" : undefined}>Un carácter especial</li>
          </ul>
        )}
      </div>
      <div className="field">
        <label htmlFor="registro-pw2">Confirmar contraseña</label>
        <input
          id="registro-pw2"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          value={confirm}
          aria-invalid={confirmError ? true : undefined}
          aria-describedby={confirmError ? "registro-pw2-e" : undefined}
          onBlur={() => touch("confirm")}
          onChange={(event) => setConfirm(event.target.value)}
        />
        {confirmError && (
          <p className="e" id="registro-pw2-e">
            {confirmError}
          </p>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn--primary" type="submit" disabled={!ready || sending} aria-busy={sending || undefined}>
        {sending ? "Creando cuenta…" : "Crear cuenta"} <span className="arr" aria-hidden="true">→</span>
      </button>
      <p className="switch">
        ¿Ya tienes cuenta?{" "}
        <a className="link" href="#login">
          Inicia sesión
        </a>
      </p>
    </form>
  )
}
