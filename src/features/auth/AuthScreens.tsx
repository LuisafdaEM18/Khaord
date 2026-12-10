import { useEffect, useRef, useState } from "react"
import type { ViewId } from "../../shared/routing/views"
import { AuthLayout } from "./AuthLayout"
import { DecodeText } from "./DecodeText"
import { LoginForm } from "./LoginForm"
import { RecuperarForm } from "./RecuperarForm"
import { RegistroForm } from "./RegistroForm"

type AuthView = "login" | "registro" | "recuperar"

const COPY: Record<AuthView, { title: string; lede: string; quoteTitle: string; quoteBody: string }> = {
  login: {
    title: "Hola de nuevo",
    lede: "Tus agentes guardaron todo donde lo dejaste.",
    quoteTitle: "Del caos a la creación.",
    quoteBody: "Escribe una idea suelta; los agentes la ordenan contigo.",
  },
  registro: {
    title: "Crea tu cuenta",
    lede: "Después solo necesitas una frase para empezar.",
    quoteTitle: "Cinco agentes, una sola app.",
    quoteBody: "Requisitos, investigación, arquitectura, desarrollo y QA.",
  },
  recuperar: {
    title: "Recupera tu acceso",
    lede: "Te enviaremos un enlace para crear una contraseña nueva.",
    quoteTitle: "Nada se pierde.",
    quoteBody: "Tus proyectos siguen guardados mientras vuelves.",
  },
}

function isAuthView(view: ViewId): view is AuthView {
  return view === "login" || view === "registro" || view === "recuperar"
}

/** Login, register, and recovery share one screen so the logo keeps spinning while the copy decodes. */
export function AuthScreens({ view, backTo, hidden }: { view: ViewId; backTo: ViewId; hidden: boolean }) {
  const mode: AuthView = isAuthView(view) ? view : "login"
  const copy = COPY[mode]
  const previous = useRef<AuthView | null>(null)
  const [play, setPlay] = useState(false)

  useEffect(() => {
    if (hidden) {
      previous.current = null
      setPlay(false)
      return
    }
    setPlay(previous.current !== null && previous.current !== mode)
    previous.current = mode
  }, [hidden, mode])

  return (
    <div className="view" data-view={mode} hidden={hidden}>
      <AuthLayout
        backTo={backTo}
        quote={
          <>
            <b>
              <DecodeText text={copy.quoteTitle} play={play} />
            </b>
            <DecodeText text={copy.quoteBody} play={play} />
          </>
        }
      >
        <h1>
          <DecodeText text={copy.title} play={play} />
        </h1>
        <p className="muted">
          <DecodeText text={copy.lede} play={play} />
        </p>
        <div className="auth-pane" key={mode}>
          {mode === "login" && <LoginForm />}
          {mode === "registro" && <RegistroForm />}
          {mode === "recuperar" && <RecuperarForm />}
        </div>
      </AuthLayout>
    </div>
  )
}
