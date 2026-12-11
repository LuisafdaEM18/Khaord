import { AgentNet } from "../features/agents/AgentNet"
import { AppShell } from "../features/projects/AppShell"

export function AgentesPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="agentes" hidden={hidden}>
      <AppShell current="agentes">
        <AgentNet />
      </AppShell>
    </div>
  )
}
