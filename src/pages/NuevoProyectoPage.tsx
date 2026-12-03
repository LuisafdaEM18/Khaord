import { AppShell } from "../features/projects/AppShell"
import { NewProjectForm } from "../features/projects/NewProjectForm"

export function NuevoProyectoPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="nuevo-proyecto" hidden={hidden}>
      <AppShell current="nuevo-proyecto">
        <NewProjectForm />
      </AppShell>
    </div>
  )
}
