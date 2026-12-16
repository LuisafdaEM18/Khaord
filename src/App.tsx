import { useEffect, useState } from "react"
import { ComoFuncionaPage } from "./pages/ComoFuncionaPage"
import { InicioPage } from "./pages/InicioPage"
import { refreshProfile } from "./features/auth/api"
import { AuthScreens } from "./features/auth/AuthScreens"
import { NuevoProyectoPage } from "./pages/NuevoProyectoPage"
import { ProyectoPage } from "./pages/ProyectoPage"
import { VistaPage } from "./pages/VistaPage"
import { AgentesPage } from "./pages/AgentesPage"
import { ProyectosPage } from "./pages/ProyectosPage"
import { useSession } from "./shared/api/session"
import { backView, noteView, VIEW_TITLES, viewFromHash, type ViewId } from "./shared/routing/views"

/** Pages that need a signed-in user; without a session they send you to log in. */
const PRIVATE = new Set<ViewId>(["proyectos", "nuevo-proyecto", "proyecto", "vista", "agentes"])

export function App() {
  const session = useSession()
  const [view, setView] = useState<ViewId>(() => viewFromHash(location.hash))
  const [backTo, setBackTo] = useState<ViewId>("inicio")
  const [tracked, setTracked] = useState(view)
  if (view !== tracked) {
    noteView(view)
    setTracked(view)
    setBackTo(backView())
  }

  useEffect(() => {
    const onHash = () => setView(viewFromHash(location.hash))
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  // Sessions saved before /auth/me existed only know the email; bring the real name once per load.
  const token = session?.token
  useEffect(() => {
    if (token) void refreshProfile()
  }, [token])

  useEffect(() => {
    if (PRIVATE.has(view) && !session) location.replace("#login")
  }, [view, session])

  useEffect(() => {
    document.title = VIEW_TITLES[view]
    window.scrollTo(0, 0)
    const root = document.querySelector<HTMLElement>(`[data-view="${view}"]`)
    const heading = root?.querySelector("h1")
    if (heading instanceof HTMLElement) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    root?.dispatchEvent(new Event("viewshown"))
  }, [view])

  return (
    <>
      <InicioPage hidden={view !== "inicio"} />
      <ComoFuncionaPage hidden={view !== "como-funciona"} />
      <AuthScreens
        view={view}
        backTo={backTo}
        hidden={view !== "login" && view !== "registro" && view !== "recuperar"}
      />
      <ProyectosPage hidden={view !== "proyectos" || !session} />
      <AgentesPage hidden={view !== "agentes" || !session} />
      <NuevoProyectoPage hidden={view !== "nuevo-proyecto" || !session} />
      <ProyectoPage hidden={view !== "proyecto" || !session} />
      <VistaPage hidden={view !== "vista" || !session} />
    </>
  )
}
