import { AgentTeam } from "../features/requirements/AgentTeam"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"

export function AgentesPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="agentes" hidden={hidden}>
      <SiteNav current="agentes" />
      <main className="page">
        <section className="deep" style={{ minHeight: "calc(100svh - 68px)", padding: "72px 0" }}>
          <div className="wrap">
            <div className="sec-head">
              <h1 style={{ fontSize: "clamp(2.4rem, 4.4vw, 3.8rem)" }}>Cinco agentes, una sola app</h1>
              <p className="muted">
                Cada agente hace una parte y le pasa el trabajo al siguiente. Hoy trabaja el de requisitos; los demás llegan
                después del MVP.
              </p>
            </div>
            <AgentTeam />
          </div>
        </section>
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
