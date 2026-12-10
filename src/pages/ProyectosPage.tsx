import { AppShell } from "../features/projects/AppShell"
import { ProjectGrid } from "../features/projects/ProjectGrid"

export function ProyectosPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="proyectos" hidden={hidden}>
      <AppShell current="proyectos">
        <ProjectGrid shown={!hidden} />
      </AppShell>
    </div>
  )
}
