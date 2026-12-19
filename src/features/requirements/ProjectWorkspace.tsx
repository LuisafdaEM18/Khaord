import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import {
  answerQuestions,
  approveRequirements,
  editRequirements,
  getRequirements,
  rejectRequirements,
  startRequirements,
  type Priority,
  type RequirementItem,
  type RequirementSet,
  type RequirementsState,
} from "./api"
import {
  answersWithModules,
  ANSWER_LIMIT,
  DEFAULT_MODULES,
  modulesFeedback,
  modulesOfferKey,
} from "../projects/blueprint"
import { ModuleBoard } from "../projects/ModuleBoard"
import { DevelopmentBrief } from "../development/DevelopmentBrief"
import { briefNote, readBrief } from "../development/brief"
import { BuildPreview } from "../development/BuildPreview"
import {
  approveDevelopment,
  downloadDevelopment,
  getDevelopment,
  startDevelopment,
  type CodeBuild,
} from "../development/api"
import { approveResearch, getResearch, startResearch, type ResearchReport } from "../research/api"
import { ResearchReportView } from "../research/ResearchReport"
import {
  approveArchitecture,
  getArchitecture,
  startArchitecture,
  type ArchitectureDocument,
} from "../architecture/api"
import { ArchitecturePlanView } from "../architecture/ArchitecturePlan"
import { correctionNote, getQa, startQa, type QaReview } from "../qa/api"
import { QaReviewView } from "../qa/QaReview"
import { downloadPdf, fileSlug } from "../../shared/export/pdf"
import "../projects/Blueprint.css"
import "./ProjectWorkspace.css"

/** What the page knows about the project; the page loads it and passes it in. */
export type WorkspaceProject = { id: string; name: string; idea: string }

type LogLine = { time: string; tone: "" | "a" | "g" | "m"; text: string }
type Failure = { message: string; retry: () => void }
type Stage = "idea" | "requisitos" | "investigacion" | "arquitectura" | "desarrollo" | "qa"

const PHASES: { id: Stage; label: string }[] = [
  { id: "idea", label: "1. Idea" },
  { id: "requisitos", label: "2. Requisitos" },
  { id: "investigacion", label: "3. Investigación" },
  { id: "arquitectura", label: "4. Arquitectura" },
  { id: "desarrollo", label: "5. Desarrollo" },
  { id: "qa", label: "6. QA y seguridad" },
]

const STAGE_META: Record<Stage, { bar: string; phase: string }> = {
  idea: { bar: "idea", phase: "Fase 1 de 6" },
  requisitos: { bar: "requisitos", phase: "Fase 2 de 6" },
  investigacion: { bar: "investigación", phase: "Fase 3 de 6" },
  arquitectura: { bar: "arquitectura", phase: "Fase 4 de 6" },
  desarrollo: { bar: "desarrollo", phase: "Fase 5 de 6" },
  qa: { bar: "QA y seguridad", phase: "Fase 6 de 6" },
}
const PRIORITIES: Priority[] = ["alta", "media", "baja"]

const clock = () => new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" })

/** `actions` goes under the title (e.g. rename and delete, owned by the projects feature). */
export function ProjectWorkspace({ project, actions }: { project: WorkspaceProject; actions?: ReactNode }) {
  const [state, setState] = useState<RequirementsState | null>(null)
  const [busy, setBusy] = useState("")
  const [failure, setFailure] = useState<Failure | null>(null)
  const [log, setLog] = useState<LogLine[]>([])
  const [modules, setModules] = useState<string[]>(DEFAULT_MODULES)
  const [offerModules, setOfferModules] = useState(false)
  const [report, setReport] = useState<ResearchReport | null>(null)
  const [researchOk, setResearchOk] = useState(false)
  const [plan, setPlan] = useState<ArchitectureDocument | null>(null)
  const [architectureOk, setArchitectureOk] = useState(false)
  const [planLoaded, setPlanLoaded] = useState(false)
  const [picked, setPicked] = useState<Stage | null>(null)
  const [planAttempt, setPlanAttempt] = useState(0)
  const [briefReady, setBriefReady] = useState(() => readBrief(project.id) !== null)
  const [build, setBuild] = useState<CodeBuild | null>(null)
  const [developmentOk, setDevelopmentOk] = useState(false)
  const [qa, setQa] = useState<QaReview | null>(null)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState("")
  const [buildRun, setBuildRun] = useState(0)
  const started = useRef<string | null>(null)
  const researchStarted = useRef<string | null>(null)
  const confirming = useRef(false)

  const note = useCallback((text: string, tone: LogLine["tone"] = "") => {
    setLog((lines) => [...lines.slice(-30), { time: clock(), tone, text }])
  }, [])

  /** Run a call to the agent: show the waiting message, store the new state, or offer a retry. */
  const run = useCallback(
    async (waiting: string, call: () => Promise<RequirementsState>, retry: () => void) => {
      setBusy(waiting)
      setFailure(null)
      try {
        const next = await call()
        setState(next)
        describe(next, note)
        return next
      } catch (error) {
        const message = error instanceof Error ? error.message : "Algo salió mal."
        setFailure({ message, retry })
        note(`error: ${message}`, "a")
        return null
      } finally {
        setBusy("")
      }
    },
    [note],
  )

  const start = useCallback(() => {
    note("requisitos: leyendo la idea", "a")
    void (async () => {
      const next = await run("El agente de requisitos está leyendo tu idea…", () => startRequirements(project.id), start)
      if (next?.requirement_set && !next.questions) {
        sessionStorage.setItem(modulesOfferKey(project.id), "1")
        setOfferModules(true)
      }
    })()
  }, [project.id, run, note])

  // Load the current state; a project the agent never saw starts the analysis right away.
  const load = useCallback(async () => {
    setBusy("Cargando el proyecto…")
    setFailure(null)
    try {
      const current = await getRequirements(project.id)
      setState(current)
      setBusy("")
      const pending = current.requirement_set && current.requirement_set.status !== "approved" && !current.questions
      setOfferModules(Boolean(pending && sessionStorage.getItem(modulesOfferKey(project.id)) === "1"))
      if (!current.run && started.current !== project.id) {
        started.current = project.id
        note(`idea recibida (${project.idea.length} caracteres)`, "m")
        start()
      } else {
        describe(current, note)
      }
    } catch (error) {
      setBusy("")
      setFailure({ message: error instanceof Error ? error.message : "Algo salió mal.", retry: () => void load() })
    }
  }, [project.id, project.idea, start, note])

  const investigate = useCallback((change = "") => {
    note(change ? "investigación: con tu cambio" : "investigación: buscando productos, tecnologías y riesgos", "a")
    const send = () =>
      void (async () => {
        setBusy("El agente de investigación está buscando…")
        setFailure(null)
        try {
          const next = await startResearch(project.id, change)
          setReport(next.report)
          note(next.report?.searched_web ? "informe listo, con fuentes" : "informe listo, sin búsqueda web", "g")
        } catch (error) {
          const message = error instanceof Error ? error.message : "Algo salió mal."
          setFailure({ message, retry: send })
          note(`error: ${message}`, "a")
        } finally {
          setBusy("")
        }
      })()
    send()
  }, [note, project.id])

  const design = useCallback((change = "") => {
    note(change ? "arquitectura: con tu cambio" : "arquitectura: pantallas, datos y API", "a")
    const send = () =>
      void (async () => {
        setBusy("El agente de arquitectura está diseñando…")
        setFailure(null)
        try {
          const next = await startArchitecture(project.id, change)
          setPlan(next.document)
          note("plano listo", "g")
        } catch (error) {
          const message = error instanceof Error ? error.message : "Algo salió mal."
          setFailure({ message, retry: send })
          note(`error: ${message}`, "a")
        } finally {
          setBusy("")
        }
      })()
    send()
  }, [note, project.id])

  useEffect(() => {
    setState(null)
    setReport(null)
    setResearchOk(false)
    setPlan(null)
    setArchitectureOk(false)
    setPlanLoaded(false)
    setPicked(null)
    setQa(null)
    setLog([])
    researchStarted.current = null
    void load()
  }, [load])

  // Each confirmation is saved on the server (`approved_at`), so it is the same on any browser.
  useEffect(() => {
    setResearchOk(Boolean(report?.approved_at))
  }, [report])

  useEffect(() => {
    setArchitectureOk(Boolean(plan?.approved_at))
  }, [plan])

  useEffect(() => {
    setDevelopmentOk(Boolean(build?.status === "completed" && build.approved_at))
  }, [build])

  useEffect(() => {
    if (!developmentOk && !build?.plan.revise) return
    let alive = true
    void getQa(project.id)
      .then((current) => alive && setQa(current.review))
      .catch(() => alive && setQa(null))
    return () => {
      alive = false
    }
  }, [developmentOk, build?.plan.revise, project.id])

  useEffect(() => {
    if (!researchOk) return
    let alive = true
    setPlanLoaded(false)
    void getArchitecture(project.id)
      .then((current) => {
        if (!alive) return
        setPlan(current.document)
        setPlanLoaded(true)
      })
      .catch((error: Error) => {
        if (!alive) return
        setPlanLoaded(true)
        setFailure({ message: error.message, retry: () => setPlanAttempt((n) => n + 1) })
      })
    return () => {
      alive = false
    }
  }, [researchOk, project.id, planAttempt])

  const set = state?.requirement_set ?? null
  const approved = set?.status === "approved"

  // Approved requirements hand off to the research agent. A saved report is reused; a missing one starts the search.
  useEffect(() => {
    if (!approved) return
    let alive = true
    void (async () => {
      try {
        const current = await getResearch(project.id)
        if (!alive) return
        setReport(current.report)
        if (current.report || researchStarted.current === project.id) return
        researchStarted.current = project.id
        investigate()
      } catch (error) {
        if (!alive) return
        const message = error instanceof Error ? error.message : "Algo salió mal."
        setFailure({ message, retry: () => investigate() })
      }
    })()
    return () => {
      alive = false
    }
  }, [approved, project.id, investigate])

  const seenBuild = useRef<{ id: string; files: number; status: string; planned: boolean } | null>(null)
  useEffect(() => {
    let alive = true
    let timer = 0
    const tick = async () => {
      try {
        const { build: next } = await getDevelopment(project.id)
        if (!alive) return
        setBuild(next)
        if (next) {
          if (!seenBuild.current || seenBuild.current.id !== next.id) {
            seenBuild.current = { id: next.id, files: 0, status: "", planned: false }
          }
          const current = seenBuild.current
          if (next.status === "running") {
            if (next.plan.summary && !current.planned) {
              note("plano de archivos listo", "g")
              current.planned = true
            }
            for (const file of next.files.slice(current.files)) note(`escrito: ${file.path}`, "g")
          }
          if (next.status === "completed" && current.status !== "completed") note("vistas listas", "g")
          if (next.status === "failed" && current.status !== "failed") note(next.error_message || "el desarrollo se detuvo", "a")
          current.files = next.files.length
          current.status = next.status
        }
        if (next?.status === "running") timer = window.setTimeout(() => void tick(), 3000)
      } catch (error) {
        if (!alive || buildRun === 0 || seenBuild.current?.status === "error") return
        seenBuild.current = { id: "error", files: 0, status: "error", planned: false }
        note(error instanceof Error ? error.message : "No pudimos leer el desarrollo.", "a")
      }
    }
    void tick()
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [project.id, buildRun, note])

  async function program() {
    const text = briefNote(project.id)
    if (!text || build?.status === "running") return
    note("desarrollo: programando las vistas", "a")
    try {
      const { build: next } = await startDevelopment(project.id, text)
      setBuild(next)
      setBuildRun((run) => run + 1)
    } catch (error) {
      note(error instanceof Error ? error.message : "No pudimos empezar el desarrollo.", "a")
    }
  }

  const questions = !set || set.status === "superseded" ? state?.questions : null
  const currentStage: Stage = developmentOk
    ? "qa"
    : architectureOk
      ? "desarrollo"
      : researchOk
        ? "arquitectura"
        : approved
          ? "investigacion"
          : "requisitos"
  const stage = picked ?? currentStage
  const working: Stage | null = !busy
    ? null
    : busy.includes("arquitectura")
      ? "arquitectura"
      : busy.includes("investigación")
        ? "investigacion"
        : "requisitos"

  /** Save a confirmation on the server; the next step only opens once it is stored. */
  async function confirm<T>(call: () => Promise<T>, done: (saved: T) => void, what: string, message: string) {
    if (confirming.current) return
    confirming.current = true
    try {
      done(await call())
      note(message, "g")
    } catch (error) {
      note(`error: ${error instanceof Error ? error.message : `No pudimos guardar la confirmación de ${what}.`}`, "a")
    } finally {
      confirming.current = false
    }
  }

  function confirmResearch() {
    if (!report) return
    void confirm(
      () => approveResearch(project.id),
      ({ report: saved }) => {
        setReport(saved)
        setPicked("arquitectura")
      },
      "investigación",
      "investigación confirmada",
    )
  }

  function confirmArchitecture() {
    if (!plan) return
    void confirm(
      () => approveArchitecture(project.id),
      ({ document: saved }) => {
        setPlan(saved)
        setPicked("desarrollo")
      },
      "arquitectura",
      "arquitectura confirmada",
    )
  }

  function confirmDevelopment() {
    if (!build || build.status !== "completed") return
    void confirm(
      () => approveDevelopment(project.id),
      ({ build: saved }) => {
        setBuild(saved)
        setPicked("qa")
      },
      "desarrollo",
      "desarrollo confirmado",
    )
  }

  async function correctCode() {
    if (!qa || busy || build?.status === "running") return
    const look = briefNote(project.id)
    const text = [look, correctionNote(qa.content)].filter(Boolean).join("\n\n").slice(0, 7500)
    note("desarrollo: corrigiendo lo que marcó QA", "a")
    setFailure(null)
    try {
      const { build: next } = await startDevelopment(project.id, text, true)
      setBuild(next)
      setBuildRun((run) => run + 1)
      setDevelopmentOk(false)
      setPicked("desarrollo")
    } catch (error) {
      const message = error instanceof Error ? error.message : "No pudimos empezar la corrección."
      setFailure({ message, retry: () => void correctCode() })
      note(`error: ${message}`, "a")
    }
  }

  function reviewCode() {
    if (busy) return
    note("qa: leyendo el código", "a")
    void (async () => {
      setBusy("El agente de QA está revisando el código…")
      setFailure(null)
      try {
        const next = await startQa(project.id)
        setQa(next.review)
        note(next.review?.content.verdict === "aprobar" ? "qa: se puede entregar" : "qa: hay hallazgos", "g")
      } catch (error) {
        const message = error instanceof Error ? error.message : "Algo salió mal."
        setFailure({ message, retry: reviewCode })
        note(`error: ${message}`, "a")
      } finally {
        setBusy("")
      }
    })()
  }

  function exportCode() {
    if (!build || build.status !== "completed" || exporting) return
    setExporting(true)
    setExportError("")
    void downloadDevelopment(project.id, build.version)
      .catch((error: unknown) => setExportError(error instanceof Error ? error.message : "No se pudo descargar el código."))
      .finally(() => setExporting(false))
  }

  const badge = busy
    ? { text: "El agente está trabajando", className: "st-live" }
    : developmentOk
      ? { text: "Desarrollo confirmado", className: "st-ok" }
      : architectureOk
      ? { text: "Arquitectura confirmada", className: "st-ok" }
      : plan
        ? { text: "Arquitectura por aprobar", className: "st-live" }
        : researchOk
          ? { text: "Lista para la arquitectura", className: "st-ok" }
          : report
            ? { text: "Informe por aprobar", className: "st-live" }
            : approved
              ? { text: "Requisitos aprobados", className: "st-ok" }
              : questions?.length
                ? { text: "Esperando tu respuesta", className: "st-live" }
                : set
                  ? { text: "Requisitos por aprobar", className: "st-live" }
                  : { text: "Preparando", className: "st-draft" }

  return (
    <>
      <a className="back" href="#proyectos">
        ← Mis proyectos
      </a>
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>{project.name}</h1>
          <p className="muted ws-idea">{project.idea}</p>
          {actions && <div className="ws-head-actions">{actions}</div>}
        </div>
        <span className={`state ${badge.className}`}>{badge.text}</span>
      </div>
      <div className="steps" aria-label="Fases del proyecto">
        {PHASES.map((phase) => {
          const reached =
            phase.id === "idea" ||
            phase.id === "requisitos" ||
            (phase.id === "investigacion" && approved) ||
            (phase.id === "arquitectura" && researchOk) ||
            (phase.id === "desarrollo" && architectureOk) ||
            (phase.id === "qa" && developmentOk)
          const className =
            phase.id === "idea"
              ? "done"
              : phase.id === "requisitos"
                ? approved
                  ? "done"
                  : "on"
                : phase.id === "investigacion" && approved
                  ? researchOk
                    ? "done"
                    : "on"
                  : phase.id === "arquitectura" && researchOk
                    ? architectureOk
                      ? "done"
                      : "on"
                    : phase.id === "desarrollo" && architectureOk
                      ? developmentOk
                        ? "done"
                        : "on"
                      : phase.id === "qa" && developmentOk
                        ? "on"
                        : undefined
          if (!reached) {
            return (
              <span key={phase.label} className={className}>
                {phase.label}
              </span>
            )
          }
          const id = phase.id
          return (
            <button
              key={phase.label}
              type="button"
              className={className}
              aria-pressed={stage === id}
              onClick={() => setPicked(id)}
            >
              {phase.label}
            </button>
          )
        })}
      </div>
      <div className="app">
        <div className="app-bar">
          <span>
            <b>{project.name}</b>, {STAGE_META[stage].bar}
          </span>
          <span>{STAGE_META[stage].phase}</span>
        </div>
        <div className="app-body detail">
          <div className="ws-main" aria-live="polite">
            {busy && working === stage ? (
              <div className="q ws-busy" role="status">
                <div className="who">
                  <span className="spin ws-spin" />
                  {busy}
                </div>
                <p className="muted">
                  {working === "requisitos" ? "Suele tardar unos segundos." : "Puede tardar cerca de un minuto."}
                </p>
              </div>
            ) : (
              <>
            {busy && (
              <p className="ws-note" role="status">
                {busy}
              </p>
            )}

            {failure && !busy && (
              <div className="form-error ws-failure" role="alert">
                <p>{failure.message}</p>
                <button className="btn btn--line btn--small" type="button" onClick={failure.retry}>
                  Reintentar
                </button>
              </div>
            )}

            {stage === "idea" && (
              <section className="ws-draft" aria-label="Idea">
                <div className="ws-draft-head">
                  <h2>Idea</h2>
                </div>
                <p className="ws-desc">{project.idea}</p>
              </section>
            )}

            {stage === "requisitos" && questions && questions.length > 0 && state?.run && (
              <Questions
                key={questions.join("|")}
                questions={questions}
                modules={modules}
                onToggleModule={(id) =>
                  setModules((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
                }
                onSubmit={(answers) => {
                  const runId = state.run!.id
                  sessionStorage.removeItem(modulesOfferKey(project.id))
                  setOfferModules(false)
                  note(`respuestas enviadas · ${modules.length} módulos`, "m")
                  const send = () =>
                    void run(
                      "El agente está leyendo tus respuestas…",
                      () => answerQuestions(runId, answersWithModules(answers, modules)),
                      send,
                    )
                  send()
                }}
              />
            )}

            {stage === "requisitos" && offerModules && set && set.status !== "superseded" && !approved && (
              <div className="bp-offer">
                <p className="muted ws-lead">
                  El agente pasó al borrador sin preguntas. Marca los módulos y pide una versión nueva, o sigue con este.
                </p>
                <ModuleBoard
                  selected={modules}
                  onToggle={(id) =>
                    setModules((current) =>
                      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
                    )
                  }
                />
                <div className="bp-foot">
                  <button
                    className="btn btn--line btn--small"
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem(modulesOfferKey(project.id))
                      setOfferModules(false)
                    }}
                  >
                    Seguir con este borrador
                  </button>
                  <button
                    className="btn bp-send btn--small"
                    type="button"
                    onClick={() => {
                      const redo = () =>
                        void run(
                          "El agente está redactando con tus módulos…",
                          () => rejectRequirements(set.id, modulesFeedback(modules)),
                          redo,
                        ).then((next) => {
                          if (!next) return
                          sessionStorage.removeItem(modulesOfferKey(project.id))
                          setOfferModules(false)
                        })
                      note("módulos enviados: pidiendo una versión nueva", "m")
                      redo()
                    }}
                  >
                    Rehacer con estos módulos
                  </button>
                </div>
              </div>
            )}

            {stage === "requisitos" && set && set.status !== "superseded" && (
              <Draft
                key={`${set.id}-${set.updated_at}`}
                projectName={project.name}
                set={set}
                onApprove={() => {
                  const approve = () => void run("Guardando tu aprobación…", () => approveRequirements(set.id), approve)
                  approve()
                }}
                onEdit={(items) => {
                  const save = () => void run("Guardando tus cambios…", () => editRequirements(set.id, items), save)
                  save()
                }}
                onReject={(feedback) => {
                  note("versión rechazada: pidiendo una nueva", "m")
                  const redo = () =>
                    void run(
                      "El agente está redactando una versión nueva…",
                      () => rejectRequirements(set.id, feedback),
                      redo,
                    )
                  redo()
                }}
              />
            )}

            {stage === "investigacion" && report && (
              <ResearchReportView
                projectName={project.name}
                report={report}
                busy={Boolean(busy)}
                confirmed={researchOk}
                onApprove={confirmResearch}
                onAgain={(text) => {
                  setPicked("investigacion")
                  investigate(text)
                }}
              />
            )}
            {stage === "investigacion" && !report && !busy && (
              <p className="muted ws-lead">El agente prepara el informe a partir de los requisitos aprobados.</p>
            )}
            {stage === "arquitectura" && researchOk && planLoaded && (
              <ArchitecturePlanView
                projectName={project.name}
                document={plan}
                stale={Boolean(plan && report && plan.research_report_id !== report.id)}
                busy={Boolean(busy)}
                confirmed={architectureOk}
                onApprove={confirmArchitecture}
                onDesign={() => {
                  setPicked("arquitectura")
                  design()
                }}
                onAgain={(text) => {
                  setPicked("arquitectura")
                  design(text)
                }}
              />
            )}
            {stage === "arquitectura" && researchOk && !planLoaded && !busy && (
              <p className="muted ws-lead" role="status">
                Cargando la arquitectura…
              </p>
            )}
            {stage === "desarrollo" && (
              <>
                <DevelopmentBrief
                  projectId={project.id}
                  onSaved={() => {
                    setBriefReady(true)
                    note("preferencias de desarrollo guardadas", "g")
                  }}
                />
                {build?.plan.revise && qa && qa.content.verdict !== "aprobar" && <QaFixes review={qa} />}
                <div className="ws-brief-actions">
                  <button className="btn btn--primary btn--small" type="button" onClick={() => void program()} disabled={!briefReady || build?.status === "running"}>
                    {build?.status === "running" ? "Programando las vistas…" : build ? "Programar de nuevo" : "Programar las vistas"}
                  </button>
                  {build?.status === "completed" && !developmentOk && (
                    <button className="btn btn--ok btn--small" type="button" onClick={confirmDevelopment}>
                      Aprobar desarrollo
                    </button>
                  )}
                  {build?.status === "completed" && developmentOk && <span className="ok-tag">Desarrollo confirmado</span>}
                  {build?.status === "completed" && (
                    <a className="btn btn--line btn--small" href={`#vista/${project.id}`}>
                      Abrir la vista
                    </a>
                  )}
                  {build?.status === "completed" && (
                    <button className="btn btn--line btn--small" type="button" onClick={exportCode} disabled={exporting}>
                      {exporting ? "Descargando…" : "Descargar el código"}
                    </button>
                  )}
                </div>
                {exportError && <p className="form-error">{exportError}</p>}
                {build?.status === "running" && <BuildProgress build={build} />}
                {build?.status === "failed" && build.error_message && <p className="form-error">{build.error_message}</p>}
              </>
            )}
            {stage === "qa" && (
              <>
                <QaReviewView
                  projectName={project.name}
                  review={qa}
                  stale={Boolean(qa?.code_build_id && build && qa.code_build_id !== build.id)}
                  busy={Boolean(busy)}
                  exporting={exporting}
                  onReview={reviewCode}
                  onCorrect={
                    qa && qa.content.verdict !== "aprobar" && qa.code_build_id === build?.id
                      ? () => void correctCode()
                      : undefined
                  }
                  onExport={exportCode}
                />
                {exportError && <p className="form-error">{exportError}</p>}
              </>
            )}
              </>
            )}
          </div>

          <div className="ws-rail">
            {build?.status === "completed" && <BuildPreview projectId={project.id} name={project.name} build={build} />}
            <div className="log ws-log" aria-label="Registro del agente">
              {log.map((line, i) => (
                <div key={i} className={`in ${line.tone}`.trim()}>
                  {line.time} {line.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

const CHECK: Record<string, string> = { parcial: "Parcial", "no cumple": "No cumple" }
const SEVERITY: Record<string, string> = { alta: "Alta", media: "Media", baja: "Baja" }

/** Files written so far, against the plan the agent just made. */
function BuildProgress({ build }: { build: CodeBuild }) {
  const planned = build.plan.files?.length ?? 0
  const written = planned > 0 ? Math.min(build.files.length, planned) : build.files.length
  return (
    <div>
      <p className="ws-progress" role="status">
        {planned > 0 ? `${written} de ${planned} archivos` : "Armando el plano de archivos…"}
      </p>
      {build.files.length > 0 && (
        <ul className="ws-fix">
          {build.files.map((file) => (
            <li key={file.path} className="mono">
              {file.path}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** The checks and findings QA sent back, shown while development corrects them. */
function QaFixes({ review }: { review: QaReview }) {
  const checks = (review.content.checks ?? []).filter((check) => check.status !== "cumple")
  const findings = review.content.findings ?? []
  if (checks.length === 0 && findings.length === 0) return null
  return (
    <div className="ws-block">
      <h3>Lo que pidió QA</h3>
      <ul className="ws-fix">
        {checks.map((check) => (
          <li key={`${check.requirement}-${check.note}`}>
            <strong>{check.requirement}</strong> {CHECK[check.status] ?? check.status}
            {check.note ? `. ${check.note}` : ""}
          </li>
        ))}
        {findings.map((finding) => (
          <li key={`${finding.where}-${finding.title}`}>
            <strong>{finding.title}</strong> {SEVERITY[finding.severity] ?? finding.severity}
            {finding.where ? ` · ${finding.where}` : ""}
            {finding.detail ? `. ${finding.detail}` : ""}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** One log line for what the agent just returned. */
function describe(state: RequirementsState, note: (text: string, tone?: LogLine["tone"]) => void) {
  const set = state.requirement_set
  if (set?.status === "approved") {
    note("requisitos aprobados", "g")
  } else if (state.questions?.length) {
    note(`${state.questions.length} ${state.questions.length === 1 ? "pregunta" : "preguntas"} para ti`, "a")
  } else if (set) {
    const count = set.items.filter((i) => i.kind === "requirement").length
    note(`borrador v${set.version}: ${count} requisitos`, "g")
  }
}

function Questions({
  questions,
  modules,
  onToggleModule,
  onSubmit,
}: {
  questions: string[]
  modules: readonly string[]
  onToggleModule: (id: string) => void
  onSubmit: (answers: string[]) => void
}) {
  const [answers, setAnswers] = useState(() => questions.map(() => ""))
  const ready = answers.every((a) => a.trim())
  const first = useRef<HTMLTextAreaElement>(null)

  // New questions arrive below the previous ones' answers: bring the first one into view.
  useEffect(() => {
    first.current?.focus({ preventScroll: true })
    first.current?.closest(".q")?.scrollIntoView({ block: "center" })
  }, [])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (ready) onSubmit(answers.map((a) => a.trim()))
  }

  return (
    <form className="ws-questions" onSubmit={submit}>
      <p className="muted ws-lead">
        El agente de requisitos necesita algunos datos antes de redactar. Responde con tus palabras y, debajo, marca los módulos.
      </p>
      {questions.map((question, i) => (
        <div className="q" key={question}>
          <div className="who">
            Pregunta {i + 1} de {questions.length}
          </div>
          <label className="t" htmlFor={`ws-answer-${i}`}>
            {question}
          </label>
          <textarea
            id={`ws-answer-${i}`}
            ref={i === 0 ? first : undefined}
            className="input ws-answer"
            rows={2}
            required
            maxLength={ANSWER_LIMIT}
            value={answers[i]}
            onChange={(event) => setAnswers((all) => all.map((a, j) => (j === i ? event.target.value : a)))}
          />
        </div>
      ))}
      <ModuleBoard selected={modules} onToggle={onToggleModule} />
      <button className="btn btn--primary" type="submit" disabled={!ready}>
        Enviar respuestas <span className="arr" aria-hidden="true">→</span>
      </button>
    </form>
  )
}

function saveRequirementsPdf(projectName: string, set: RequirementSet) {
  const requirements = set.items.filter((item) => item.kind === "requirement")
  const out = set.items.filter((item) => item.kind === "out_of_scope")
  downloadPdf(`khaord-requisitos-${fileSlug(projectName)}.pdf`, `${projectName} · Requisitos`, [
    {
      heading: "Requisitos",
      lines: requirements.flatMap((item) => [
        `${item.code} ${item.title}`,
        item.description,
        ...item.acceptance_criteria.map((criterion) => `· ${criterion}`),
        "",
      ]),
    },
    { heading: "Fuera de esta versión", lines: out.map((item) => `${item.code} ${item.title}`) },
  ])
}

type DraftProps = {
  projectName: string
  set: RequirementSet
  onApprove: () => void
  onEdit: (items: Omit<RequirementItem, "code">[]) => void
  onReject: (feedback: string) => void
}

function Draft({ projectName, set, onApprove, onEdit, onReject }: DraftProps) {
  const [mode, setMode] = useState<"view" | "edit" | "reject">("view")
  const [feedback, setFeedback] = useState("")
  const approved = set.status === "approved"
  const requirements = set.items.filter((i) => i.kind === "requirement")
  const outOfScope = set.items.filter((i) => i.kind === "out_of_scope")

  if (mode === "edit") {
    return <Editor set={set} onCancel={() => setMode("view")} onSave={onEdit} />
  }

  return (
    <div className="ws-draft">
      <div className="ws-draft-head">
        <h2>{approved ? "Requisitos aprobados" : `Borrador ${set.version > 1 ? `v${set.version}` : ""}`.trim()}</h2>
        <span className="muted">
          {requirements.length} requisitos{outOfScope.length ? ` · ${outOfScope.length} fuera de esta versión` : ""}
        </span>
      </div>

      {requirements.map((item) => (
        <div className="req" key={item.code}>
          <span className="id">{item.code}</span>
          <div>
            <h3>{item.title}</h3>
            {item.description && <p className="muted ws-desc">{item.description}</p>}
            {item.acceptance_criteria.length > 0 && (
              <ul className="ws-criteria" aria-label="Criterios de aceptación">
                {item.acceptance_criteria.map((criterion) => (
                  <li key={criterion}>{criterion}</li>
                ))}
              </ul>
            )}
          </div>
          {approved ? <span className="ok-tag">Aprobado</span> : <span className="mono muted">{item.priority}</span>}
        </div>
      ))}

      {outOfScope.length > 0 && (
        <div className="ws-oos">
          <h3>Fuera de esta versión</h3>
          <ul>
            {outOfScope.map((item) => (
              <li key={item.code}>
                <span className="mono">{item.code}</span> {item.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      {approved ? (
        <div className="ws-actions">
          <p className="ws-next">Listo. El agente de investigación sigue con este alcance.</p>
          <button className="btn btn--line btn--small" type="button" onClick={() => saveRequirementsPdf(projectName, set)}>
            Descargar PDF
          </button>
        </div>
      ) : mode === "reject" ? (
        <form
          className="ws-reject"
          onSubmit={(event) => {
            event.preventDefault()
            if (feedback.trim()) onReject(feedback.trim())
          }}
        >
          <label htmlFor="ws-feedback">¿Qué cambiarías? El agente redactará una versión nueva con tu comentario.</label>
          <textarea
            id="ws-feedback"
            className="input ws-answer"
            rows={3}
            required
            autoFocus
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
          />
          <div className="ws-actions">
            <button className="btn btn--primary btn--small" type="submit" disabled={!feedback.trim()}>
              Pedir una versión nueva
            </button>
            <button className="btn btn--line btn--small" type="button" onClick={() => setMode("view")}>
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="ws-actions">
          <button className="btn btn--ok btn--small" type="button" onClick={onApprove}>
            Aprobar requisitos
          </button>
          <button className="btn btn--line btn--small" type="button" onClick={() => setMode("edit")}>
            Editar
          </button>
          <button className="btn btn--line btn--small ws-muted" type="button" onClick={() => setMode("reject")}>
            Rechazar
          </button>
          <button className="btn btn--line btn--small" type="button" onClick={() => saveRequirementsPdf(projectName, set)}>
            Descargar PDF
          </button>
        </div>
      )}
    </div>
  )
}

type Editable = Omit<RequirementItem, "code" | "acceptance_criteria"> & { key: number; criteria: string }

function Editor({
  set,
  onCancel,
  onSave,
}: {
  set: RequirementSet
  onCancel: () => void
  onSave: (items: Omit<RequirementItem, "code">[]) => void
}) {
  const nextKey = useRef(set.items.length)
  const [items, setItems] = useState<Editable[]>(() =>
    set.items.map((item, key) => ({
      key,
      kind: item.kind,
      title: item.title,
      description: item.description,
      priority: item.priority,
      criteria: item.acceptance_criteria.join("\n"),
    })),
  )
  const valid = items.some((i) => i.kind === "requirement") && items.every((i) => i.title.trim())

  const change = (key: number, patch: Partial<Editable>) =>
    setItems((all) => all.map((item) => (item.key === key ? { ...item, ...patch } : item)))

  function save(event: FormEvent) {
    event.preventDefault()
    if (!valid) return
    onSave(
      items.map((item) => ({
        kind: item.kind,
        title: item.title.trim(),
        description: item.description.trim(),
        priority: item.kind === "requirement" ? (item.priority ?? "media") : null,
        acceptance_criteria:
          item.kind === "requirement"
            ? item.criteria
                .split("\n")
                .map((c) => c.trim())
                .filter(Boolean)
            : [],
      })),
    )
  }

  return (
    <form className="ws-editor" onSubmit={save}>
      <p className="muted ws-lead">Cambia lo que quieras. Los códigos se vuelven a numerar al guardar.</p>
      {items.map((item, index) => (
        <fieldset className="ws-edit-item" key={item.key}>
          <legend>{item.kind === "requirement" ? "Requisito" : "Fuera de esta versión"}</legend>
          <label>
            Título
            <input
              className="input"
              value={item.title}
              required
              onChange={(event) => change(item.key, { title: event.target.value })}
            />
          </label>
          {item.kind === "requirement" && (
            <>
              <label>
                Descripción
                <textarea
                  className="input ws-answer"
                  rows={2}
                  value={item.description}
                  onChange={(event) => change(item.key, { description: event.target.value })}
                />
              </label>
              <label>
                Criterios de aceptación (uno por línea)
                <textarea
                  className="input ws-answer"
                  rows={3}
                  value={item.criteria}
                  onChange={(event) => change(item.key, { criteria: event.target.value })}
                />
              </label>
              <label>
                Prioridad
                <select
                  className="input"
                  value={item.priority ?? "media"}
                  onChange={(event) => change(item.key, { priority: event.target.value as Priority })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <button
            className="btn btn--line btn--small ws-muted"
            type="button"
            aria-label={`Quitar ${item.title || `elemento ${index + 1}`}`}
            onClick={() => setItems((all) => all.filter((other) => other.key !== item.key))}
          >
            Quitar
          </button>
        </fieldset>
      ))}
      <div className="ws-actions">
        <button
          className="btn btn--line btn--small"
          type="button"
          onClick={() =>
            setItems((all) => [
              ...all,
              { key: nextKey.current++, kind: "requirement", title: "", description: "", priority: "media", criteria: "" },
            ])
          }
        >
          Agregar requisito
        </button>
      </div>
      <div className="ws-actions">
        <button className="btn btn--primary btn--small" type="submit" disabled={!valid}>
          Guardar cambios
        </button>
        <button className="btn btn--line btn--small" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
