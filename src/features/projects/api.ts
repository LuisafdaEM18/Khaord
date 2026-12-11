import { api } from "../../shared/api/client"

export type ProjectStatus = "draft" | "requirements_review" | "ready" | "running" | "completed" | "failed"

export type Project = {
  id: string
  name: string
  idea_description: string
  status: ProjectStatus
  created_at: string
  updated_at: string
}

export function listProjects() {
  return api<Project[]>("/projects")
}

export function createProject(name: string, idea: string) {
  return api<Project>("/projects", { method: "POST", body: { name: name.trim(), idea_description: idea.trim() } })
}

export function getProject(id: string) {
  return api<Project>(`/projects/${encodeURIComponent(id)}`)
}

export function renameProject(id: string, name: string) {
  return api<Project>(`/projects/${encodeURIComponent(id)}`, { method: "PATCH", body: { name: name.trim() } })
}

/** Deletes the project with everything the agents made for it. */
export function deleteProject(id: string) {
  return api<void>(`/projects/${encodeURIComponent(id)}`, { method: "DELETE" })
}

/** Label and colour class for a project's status in the list. */
export const STATUS: Record<ProjectStatus, { label: string; className: string }> = {
  draft: { label: "Con el agente de requisitos", className: "st-live" },
  requirements_review: { label: "Requisitos por aprobar", className: "st-live" },
  ready: { label: "Requisitos aprobados", className: "st-ok" },
  running: { label: "En construcción", className: "st-live" },
  completed: { label: "Terminado", className: "st-ok" },
  failed: { label: "Con un error", className: "st-draft" },
}

const relative = new Intl.RelativeTimeFormat("es", { numeric: "auto" })

/** "hace 5 minutos", "ayer"… */
export function timeAgo(iso: string) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ]
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit)
  }
  return "hace un momento"
}
