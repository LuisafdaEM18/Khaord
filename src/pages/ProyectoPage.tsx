import { AppShell } from "../features/projects/AppShell"
import { ProjectWorkspace } from "../features/requirements/ProjectWorkspace"

export function ProyectoPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="proyecto" hidden={hidden}>
      <AppShell>
        <ProjectWorkspace shown={!hidden} />
      </AppShell>
    </div>
  )
}
