import { AgentOrbitalCarousel } from "../features/agents/AgentOrbitalCarousel"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"

export function AgentesPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="agentes" hidden={hidden}>
      <SiteNav current="agentes" />
      <main className="page">
        <h1 className="sr-only">Cinco agentes, una sola app</h1>
        <AgentOrbitalCarousel />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
