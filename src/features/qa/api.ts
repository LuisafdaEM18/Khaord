import { api } from "../../shared/api/client"

export type QaCheck = { requirement: string; status: "cumple" | "parcial" | "no cumple" | string; note: string }
export type QaFinding = { severity: "alta" | "media" | "baja" | string; title: string; where: string; detail: string }

export type QaContent = {
  summary?: string
  verdict?: "aprobar" | "devolver" | string
  checks?: QaCheck[]
  findings?: QaFinding[]
}

export type QaReview = {
  id: string
  version: number
  code_build_id: string | null
  content: QaContent
  created_at: string
}

export type QaState = { review: QaReview | null }

export const getQa = (projectId: string) => api<QaState>(`/projects/${projectId}/qa`)

export const startQa = (projectId: string) => api<QaState>(`/projects/${projectId}/qa`, { method: "POST" })

const NOTE_LIMIT = 7500

/** The extra note the development agent reads when QA sends the code back. */
export function correctionNote(content: QaContent): string {
  const lines = ["Corrige la versión actual. Conserva lo que ya cumple y cambia solo esto:"]
  if (content.summary) lines.push(content.summary)
  for (const check of content.checks ?? []) {
    if (check.status === "cumple") continue
    lines.push(`- ${check.requirement} (${check.status}): ${check.note}`)
  }
  for (const finding of content.findings ?? []) {
    lines.push(`- ${finding.severity} en ${finding.where}: ${finding.title}. ${finding.detail}`)
  }
  return lines.join("\n").slice(0, NOTE_LIMIT)
}
