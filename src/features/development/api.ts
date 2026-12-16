import { ApiError, api } from "../../shared/api/client"
import { getSession } from "../../shared/api/session"

export type CodeFile = { path: string; content: string; model: string }

export type CodePlan = {
  summary?: string
  files?: { path: string; purpose?: string }[]
  run_steps?: string[]
  note?: string
  revise?: boolean
}

export type CodeBuild = {
  id: string
  version: number
  architecture_document_id: string | null
  status: "running" | "completed" | "failed"
  plan: CodePlan
  files: CodeFile[]
  error_message: string | null
  finished_at: string | null
}

export type DevelopmentState = { build: CodeBuild | null }

export const developmentOkKey = (buildId: string) => `khaord.development-ok.${buildId}`

export const developmentRemembered = (buildId: string) => localStorage.getItem(developmentOkKey(buildId)) === "1"

export function rememberDevelopment(buildId: string) {
  localStorage.setItem(developmentOkKey(buildId), "1")
}

export const getDevelopment = (projectId: string) => api<DevelopmentState>(`/projects/${projectId}/development`)

export const startDevelopment = (projectId: string, note: string, revise = false) =>
  api<DevelopmentState>(`/projects/${projectId}/development`, { method: "POST", body: { note, revise } })

/** The finished build as a zip, in the language the agent wrote. */
export async function downloadDevelopment(projectId: string, version: number) {
  const token = getSession()?.token
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  let response: Response
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL ?? "/api"}/projects/${projectId}/development/download`, { headers })
  } catch {
    throw new ApiError(0, "Fallo de conexión,intenta en unos minutos.")
  }
  if (!response.ok) {
    const status = response.status >= 500 && response.status !== 503 ? 0 : response.status
    const messages: Record<number, string> = {
      0: "Fallo de conexión,intenta en unos minutos.",
      401: "Tu sesión terminó. Vuelve a iniciar sesión.",
      409: "Esto ya cambió mientras tanto. Recarga la página para ver el estado actual.",
    }
    throw new ApiError(response.status, messages[status] ?? "No se pudo exportar el código.")
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `khaord-v${version}.zip`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
