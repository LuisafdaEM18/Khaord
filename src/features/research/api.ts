import { api } from "../../shared/api/client"

export type ResearchProduct = { name: string; url: string; description: string; takeaway: string }
export type ResearchTechnology = { name: string; category: string; reason: string }
export type ResearchRisk = { title: string; description: string; mitigation: string }

export type ResearchContent = {
  summary?: string
  similar_products?: ResearchProduct[]
  technologies?: ResearchTechnology[]
  risks?: ResearchRisk[]
}

export type ResearchSource = { title: string; url: string }

export type ResearchReport = {
  id: string
  version: number
  requirement_set_id: string | null
  content: ResearchContent
  sources: ResearchSource[]
  searched_web: boolean
  created_at: string
  /** Set by the server when the person confirms the report; the architecture needs it. */
  approved_at: string | null
}

export type ResearchState = { report: ResearchReport | null }

export const getResearch = (projectId: string) => api<ResearchState>(`/projects/${projectId}/research`)

export const approveResearch = (projectId: string) =>
  api<ResearchState>(`/projects/${projectId}/research/approve`, { method: "POST" })

export const startResearch = (projectId: string, note = "") =>
  api<ResearchState>(`/projects/${projectId}/research`, { method: "POST", body: { note } })
