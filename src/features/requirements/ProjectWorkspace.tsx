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
import "../projects/Blueprint.css"
import "./ProjectWorkspace.css"

/** What the page knows about the project; the page loads it and passes it in. */
export type WorkspaceProject = { id: string; name: string; idea: string }

type LogLine = { time: string; tone: "" | "a" | "g" | "m"; text: string }
type Failure = { message: string; retry: () => void }

const PHASES = ["1. Idea", "2. Requisitos", "3. Investigación", "4. Arquitectura", "5. Desarrollo", "6. QA"]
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
  const started = useRef<string | null>(null)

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

  useEffect(() => {
    setState(null)
    setLog([])
    void load()
  }, [load])

  const set = state?.requirement_set ?? null
  const approved = set?.status === "approved"
  const questions = !set || set.status === "superseded" ? state?.questions : null
  const badge = busy
    ? { text: "El agente está trabajando", className: "st-live" }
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
          const className = phase.startsWith("1")
            ? "done"
            : phase.startsWith("2")
              ? approved
                ? "done"
                : "on"
              : undefined
          return (
            <span key={phase} className={className}>
              {phase}
            </span>
          )
        })}
      </div>
      <div className="app">
        <div className="app-bar">
          <span>
            <b>{project.name}</b>, requisitos
          </span>
          <span>Fase 2 de 6</span>
        </div>
        <div className="app-body detail">
          <div className="ws-main" aria-live="polite">
            {busy && (
              <div className="q ws-busy" role="status">
                <div className="who">
                  <span className="spin ws-spin" />
                  {busy}
                </div>
                <p className="muted">Suele tardar unos segundos.</p>
              </div>
            )}

            {failure && !busy && (
              <div className="form-error ws-failure" role="alert">
                <p>{failure.message}</p>
                <button className="btn btn--line btn--small" type="button" onClick={failure.retry}>
                  Reintentar
                </button>
              </div>
            )}

            {!busy && questions && questions.length > 0 && state?.run && (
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

            {!busy && offerModules && set && set.status !== "superseded" && !approved && (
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

            {!busy && set && set.status !== "superseded" && (
              <Draft
                key={`${set.id}-${set.updated_at}`}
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
          </div>

          <div className="log ws-log" aria-label="Registro del agente">
            {log.map((line, i) => (
              <div key={i} className={`in ${line.tone}`.trim()}>
                {line.time} {line.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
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

type DraftProps = {
  set: RequirementSet
  onApprove: () => void
  onEdit: (items: Omit<RequirementItem, "code">[]) => void
  onReject: (feedback: string) => void
}

function Draft({ set, onApprove, onEdit, onReject }: DraftProps) {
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
        <p className="ws-next">
          Listo. La siguiente fase, <b>Investigación</b>, llega después del MVP.
        </p>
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
