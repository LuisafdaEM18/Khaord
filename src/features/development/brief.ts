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
