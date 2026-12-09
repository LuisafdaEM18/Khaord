import { useEffect, useState } from "react"
import { ComoFuncionaPage } from "./pages/ComoFuncionaPage"
import { InicioPage } from "./pages/InicioPage"
import { LoginPage } from "./pages/LoginPage"
import { NuevoProyectoPage } from "./pages/NuevoProyectoPage"
import { ProyectoPage } from "./pages/ProyectoPage"
import { ProyectosPage } from "./pages/ProyectosPage"
import { RecuperarPage } from "./pages/RecuperarPage"
import { RegistroPage } from "./pages/RegistroPage"
import { VIEW_TITLES, viewFromHash, type ViewId } from "./shared/routing/views"

export function App() {
  const [view, setView] = useState<ViewId>(() => viewFromHash(location.hash))

  useEffect(() => {
    const onHash = () => setView(viewFromHash(location.hash))
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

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
      <LoginPage hidden={view !== "login"} />
      <RegistroPage hidden={view !== "registro"} />
      <RecuperarPage hidden={view !== "recuperar"} />
      <ProyectosPage hidden={view !== "proyectos"} />
      <NuevoProyectoPage hidden={view !== "nuevo-proyecto"} />
      <ProyectoPage hidden={view !== "proyecto"} />
    </>
  )
}
