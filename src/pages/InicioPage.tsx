import { AgentDeck } from "../features/agents/AgentDeck"
import { useSession } from "../shared/api/session"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"
import "../styles/theme-term.css"
import "../styles/home.css"

/** Home: a short promise, then the five agents as the main piece. */
export function InicioPage({ hidden }: { hidden: boolean }) {
  const session = useSession()
  return (
    <div className="view theme-term" data-view="inicio" hidden={hidden}>
      <SiteNav current="inicio" variant="term" />
      <main className="page">
        <section className="home-intro" aria-labelledby="h1-inicio">
          <h1 id="h1-inicio" tabIndex={-1}>
            Tu app web, armada por agentes de IA.
          </h1>
          <p className="home-lede">
            Describe tu idea en lenguaje natural. Cinco agentes se reparten el trabajo: toca cualquiera para ver qué hace.
          </p>
          <div className="hero-ctas">
            <a className="btn btn--primary" href={session ? "#proyectos" : "#registro"}>
              {session ? "Ir a mis proyectos" : "Crear mi primer proyecto"} <span className="arr" aria-hidden="true">→</span>
            </a>
            <a className="btn btn--line" href="#como-funciona">
              Cómo funciona
            </a>
          </div>
        </section>
        <AgentDeck />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
