export const VIEWS = [
  "inicio",
  "agentes",
  "login",
  "registro",
  "recuperar",
  "proyectos",
  "nuevo-proyecto",
  "proyecto",
] as const

export type ViewId = (typeof VIEWS)[number]

export const VIEW_TITLES: Record<ViewId, string> = {
  inicio: "Inicio · KHAORD",
  agentes: "Agentes · KHAORD",
  login: "Iniciar sesión · KHAORD",
  registro: "Crear cuenta · KHAORD",
  recuperar: "Recuperar contraseña · KHAORD",
  proyectos: "Mis proyectos · KHAORD",
  "nuevo-proyecto": "Nuevo proyecto · KHAORD",
  proyecto: "Torneos de pádel · KHAORD",
}

export function viewFromHash(hash: string): ViewId {
  const name = hash.replace(/^#/, "") || "inicio"
  return (VIEWS as readonly string[]).includes(name) ? (name as ViewId) : "inicio"
}

export function goTo(view: ViewId) {
  location.hash = view
}
