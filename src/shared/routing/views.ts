export const VIEWS = [
  "inicio",
  "como-funciona",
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
  "como-funciona": "Cómo funciona · KHAORD",
  login: "Iniciar sesión · KHAORD",
  registro: "Crear cuenta · KHAORD",
  recuperar: "Recuperar contraseña · KHAORD",
  proyectos: "Mis proyectos · KHAORD",
  "nuevo-proyecto": "Nuevo proyecto · KHAORD",
  proyecto: "Torneos de pádel · KHAORD",
}

/** Old addresses that now live elsewhere: the agents page became the home. */
const ALIASES: Record<string, ViewId> = { agentes: "inicio" }

/** The view is the first segment of the hash; the rest (e.g. `#inicio/requisitos`) belongs to the page. */
export function viewFromHash(hash: string): ViewId {
  const name = hash.replace(/^#/, "").split("/")[0] || "inicio"
  if (name in ALIASES) return ALIASES[name]
  return (VIEWS as readonly string[]).includes(name) ? (name as ViewId) : "inicio"
}

export function goTo(view: ViewId) {
  location.hash = view
}

/** In-app trail, so Volver walks back through the views instead of bouncing between the last two. */
const trail: ViewId[] = [viewFromHash(location.hash)]

export function noteView(next: ViewId) {
  if (trail[trail.length - 1] === next) return
  if (trail[trail.length - 2] === next) trail.pop()
  else trail.push(next)
}

export function backView(): ViewId {
  return trail[trail.length - 2] ?? "inicio"
}
