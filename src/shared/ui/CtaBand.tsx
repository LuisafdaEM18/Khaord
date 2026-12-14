import { useSession } from "../api/session"

export function CtaBand() {
  const session = useSession()
  return (
    <section className="cta-band">
      <div className="wrap">
        <h2>Empieza con una frase suelta</h2>
        <a className="btn btn--primary" href={session ? "#proyectos" : "#registro"}>
          {session ? "Ir a mis proyectos" : "Crear cuenta gratis"} <span className="arr" aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  )
}
