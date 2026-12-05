import { AgentOrbitalCarousel } from "../features/agents/AgentOrbitalCarousel"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"

export function AgentesPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="agentes" hidden={hidden}>
      <SiteNav current="agentes" />
      <main className="page">
        <AgentOrbitalCarousel />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
