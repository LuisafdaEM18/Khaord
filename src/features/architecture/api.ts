import { api } from "../../shared/api/client"

export type ArchitecturePiece = { name: string; role: string; reason: string }
export type ArchitectureScreen = { name: string; purpose: string; covers: string[] }
export type ArchitectureField = { name: string; type: string; notes: string }
export type ArchitectureRelation = { to: string; label: string }
export type ArchitectureEntity = {
  name: string
  purpose: string
  fields: ArchitectureField[]
  relations: ArchitectureRelation[] | string
}
export type ArchitectureDatabase = { kind: string; engine: string; reason: string }
export type ArchitectureEndpoint = { method: string; path: string; purpose: string; auth: boolean }
export type ArchitectureDecision = { title: string; choice: string; reason: string }

export type ArchitectureContent = {
  summary?: string
  stack?: ArchitecturePiece[]
  screens?: ArchitectureScreen[]
  database?: ArchitectureDatabase
  entities?: ArchitectureEntity[]
  endpoints?: ArchitectureEndpoint[]
  decisions?: ArchitectureDecision[]
}

export type ArchitectureDocument = {
  id: string
  version: number
  research_report_id: string | null
  content: ArchitectureContent
  created_at: string
}

export type ArchitectureState = { document: ArchitectureDocument | null }

export const architectureOkKey = (documentId: string) => `khaord.architecture-ok.${documentId}`

export const architectureRemembered = (documentId: string) => localStorage.getItem(architectureOkKey(documentId)) === "1"

/** The confirmation stays in this browser, on this version of the plan. */
export function rememberArchitecture(documentId: string) {
  localStorage.setItem(architectureOkKey(documentId), "1")
}

export const getArchitecture = (projectId: string) => api<ArchitectureState>(`/projects/${projectId}/architecture`)

export const startArchitecture = (projectId: string, note = "") =>
  api<ArchitectureState>(`/projects/${projectId}/architecture`, { method: "POST", body: { note } })
