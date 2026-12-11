import { api } from "../../shared/api/client"

export type Priority = "alta" | "media" | "baja"

export type RequirementItem = {
  code: string
  kind: "requirement" | "out_of_scope"
  title: string
  description: string
  priority: Priority | null
  acceptance_criteria: string[]
}

export type Run = {
  id: string
  status: "queued" | "running" | "waiting_human" | "completed" | "failed" | "cancelled"
  current_step: string | null
  error_message: string | null
}

export type RequirementSet = {
  id: string
  version: number
  status: "pending_approval" | "approved" | "superseded"
  items: RequirementItem[]
  approved_at: string | null
  updated_at: string
}

/** `questions` while the agent waits for answers; `requirement_set` once it drafted them. */
export type RequirementsState = {
  run: Run | null
  questions: string[] | null
  requirement_set: RequirementSet | null
}

export const getRequirements = (projectId: string) => api<RequirementsState>(`/projects/${projectId}/requirements`)

export const startRequirements = (projectId: string) =>
  api<RequirementsState>(`/projects/${projectId}/requirements`, { method: "POST" })

export const answerQuestions = (runId: string, answers: string[]) =>
  api<RequirementsState>(`/runs/${runId}/answers`, { method: "POST", body: { answers } })

export const approveRequirements = (setId: string) =>
  api<RequirementsState>(`/requirement-sets/${setId}/approve`, { method: "POST" })

export const editRequirements = (setId: string, items: Omit<RequirementItem, "code">[]) =>
  api<RequirementsState>(`/requirement-sets/${setId}`, { method: "PATCH", body: { items } })

export const rejectRequirements = (setId: string, feedback: string) =>
  api<RequirementsState>(`/requirement-sets/${setId}/reject`, { method: "POST", body: { feedback } })
