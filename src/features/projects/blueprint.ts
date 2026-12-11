/** Shared pieces of the new-project plano: the prompt, a category, then modules after the agent's questions. */

export const PROMPT_LIMIT = 2000

/** Room left so the module line still fits in an answer the server accepts (2.000). */
export const ANSWER_LIMIT = 1500

export const CATEGORIES = [
  { id: "saas", label: "SaaS / App de Gestión" },
  { id: "citas", label: "Citas y Reservas" },
  { id: "tienda", label: "Tienda / Marketplace" },
  { id: "red", label: "Red / Comunidad" },
  { id: "herramienta", label: "Herramienta Personalizada" },
] as const

export type CategoryId = (typeof CATEGORIES)[number]["id"]

export const MODULE_GROUPS: { id: string; label: string; items: { id: string; label: string }[] }[] = [
  {
    id: "core",
    label: "A. Core",
    items: [
      { id: "auth", label: "Autenticación y Roles" },
      { id: "profile", label: "Perfil de Usuario" },
      { id: "calendar", label: "Calendario / Agenda" },
    ],
  },
  {
    id: "interaccion",
    label: "B. Interacción",
    items: [
      { id: "notify", label: "Notificaciones WhatsApp/Push" },
      { id: "chat", label: "Chat / Mensajería" },
      { id: "pay", label: "Pagos y Pasarela" },
    ],
  },
  {
    id: "datos",
    label: "C. Datos y Admin",
    items: [
      { id: "dashboard", label: "Panel de Control / Dashboard" },
      { id: "pdf", label: "Exportar PDF / Reportes" },
      { id: "admin", label: "Configuración / Admin" },
    ],
  },
]

export const DEFAULT_MODULES = ["auth", "profile", "calendar"]

const MODULES = MODULE_GROUPS.flatMap((group) => group.items)

export function categoryLabel(id: string | null) {
  return CATEGORIES.find((category) => category.id === id)?.label ?? null
}

export function moduleLabels(selected: readonly string[]) {
  return MODULES.filter((item) => selected.includes(item.id)).map((item) => item.label)
}

/** What the agent should treat as the chosen structure, after the questions or instead of them. */
export function modulesFeedback(selected: readonly string[]) {
  const labels = moduleLabels(selected)
  return labels.length
    ? `Módulos elegidos para el plano: ${labels.join(", ")}.`
    : "Módulos elegidos para el plano: ninguno."
}

/** The agent reads this as part of the last answer, after the person's own words. */
export function answersWithModules(answers: string[], selected: readonly string[]) {
  const line = modulesFeedback(selected)
  const next = answers.slice()
  const last = next.length - 1
  const room = 2000 - line.length - 2
  next[last] = `${next[last].trim().slice(0, room)}\n\n${line}`
  return next
}

export function modulesOfferKey(projectId: string) {
  return `khaord.modules-offer.${projectId}`
}

const TEXT_EXT = new Set(["txt", "md", "markdown", "csv", "json", "log"])
const FILE_CAP = 8_000
const IDEA_CAP = 12_000

export type AttachedDoc = { name: string; text: string }

export async function readDocument(file: File): Promise<AttachedDoc> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
  if (!TEXT_EXT.has(ext) && !file.type.startsWith("text/")) {
    throw new Error("Solo puedo leer documentos de texto: .txt, .md, .csv o .json.")
  }
  const text = (await file.text()).replaceAll("\u0000", "").trim()
  if (!text) throw new Error(`«${file.name}» está vacío.`)
  return { name: file.name, text: text.length > FILE_CAP ? text.slice(0, FILE_CAP) : text }
}

/** Prompt, plus the category and any document the agent should read with it. */
export function composeIdea(prompt: string, categoryId: string | null, files: readonly AttachedDoc[]) {
  const parts = [prompt.trim()]
  const category = categoryLabel(categoryId)
  if (category) parts.push(`Categoría: ${category}.`)
  if (files.length) {
    parts.push(files.map((file) => `Documento «${file.name}»:\n${file.text}`).join("\n\n"))
  }
  const idea = parts.join("\n\n")
  return idea.length > IDEA_CAP ? idea.slice(0, IDEA_CAP) : idea
}
