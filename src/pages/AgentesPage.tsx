import { AgentDeck } from "../features/agents/AgentDeck"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"
import "../styles/theme-term.css"

export function AgentesPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view theme-term" data-view="agentes" hidden={hidden}>
      <SiteNav current="agentes" variant="term" />
      <main className="page">
        <AgentDeck />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
