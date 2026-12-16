export type DevelopmentBrief = {
  colors: "frios" | "calidos" | "agente"
  look: "minimalista" | "futurista" | "vintage" | "pop" | "corporativa"
  landing: "si" | "no"
  surface: "web" | "web-y-movil"
  theme: "oscura" | "clara" | "agente"
}

export function briefKey(projectId: string) {
  return `khaord.development-brief.${projectId}`
}

export function readBrief(projectId: string): DevelopmentBrief | null {
  try {
    const raw = localStorage.getItem(briefKey(projectId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<DevelopmentBrief>
    if (!parsed.colors || !parsed.look || !parsed.landing || !parsed.surface || !parsed.theme) return null
    return parsed as DevelopmentBrief
  } catch {
    return null
  }
}

export function saveBrief(projectId: string, brief: DevelopmentBrief) {
  localStorage.setItem(briefKey(projectId), JSON.stringify(brief))
}

const LABELS = {
  colors: { frios: "fríos", calidos: "cálidos", agente: "que el agente elija" },
  look: { minimalista: "minimalista", futurista: "futurista", vintage: "vintage", pop: "pop", corporativa: "corporativa" },
  landing: { si: "sí, con una página de presentación", no: "no, entra directo a la app" },
  surface: { web: "solo web", "web-y-movil": "web y móvil" },
  theme: { oscura: "oscura", clara: "clara", agente: "que el agente elija" },
} as const

/** The note the development agent reads. Null until the five answers are saved. */
export function briefNote(projectId: string): string | null {
  const brief = readBrief(projectId)
  if (!brief) return null
  return [
    "Preferencias para las vistas:",
    `Colores: ${LABELS.colors[brief.colors]}.`,
    `Estética: ${LABELS.look[brief.look]}.`,
    `Página de presentación: ${LABELS.landing[brief.landing]}.`,
    `Dónde se usa: ${LABELS.surface[brief.surface]}.`,
    `Interfaz: ${LABELS.theme[brief.theme]}.`,
    "Incluye una página de inicio con el nombre del proyecto como logo.",
  ].join("\n")
}
