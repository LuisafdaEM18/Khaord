import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { createProject } from "./api"
import { CATEGORIES, PROMPT_LIMIT, categoryLabel, composeIdea, readDocument, type AttachedDoc } from "./blueprint"
import "./Blueprint.css"

const count = new Intl.NumberFormat("es")

const CAT_ICON: Record<string, ReactNode> = {
  saas: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M8 21h8M12 18v3M9 9.5l1.6 1.6L14 8" />
    </svg>
  ),
  citas: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  ),
  tienda: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 6h2l1.2 9h9.6L20 8H8" />
      <circle cx="10" cy="18.5" r="1.3" />
      <circle cx="16.5" cy="18.5" r="1.3" />
    </svg>
  ),
  red: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="8" cy="9" r="2.2" />
      <circle cx="16" cy="9" r="2.2" />
      <path d="M4.5 18c.6-2.2 2-3.4 3.5-3.4S11 15.8 11.5 18M12.5 18c.6-2.2 2-3.4 3.5-3.4S19 15.8 19.5 18" />
    </svg>
  ),
  herramienta: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l1.2 3.4L17 7.2 13.2 8.6 12 12l-1.2-3.4L7 7.2l3.8-1.4L12 3zM6 14l.7 2 2 .6-2 .7L6 19.2 5.3 17.2 3.2 16.6l2.1-.6L6 14zM17 13l1 2.4 2.4.8-2.4.9-1 2.4-1-2.4-2.4-.9 2.4-.8L17 13z" />
    </svg>
  ),
}

export function NewProjectForm() {
  const menuId = useId()
  const addRef = useRef<HTMLDivElement>(null)
  const plusRef = useRef<HTMLButtonElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState("")
  const [prompt, setPrompt] = useState("")
  const [category, setCategory] = useState<string | null>(null)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [files, setFiles] = useState<AttachedDoc[]>([])
  const [menu, setMenu] = useState(false)
  const [reading, setReading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!menu) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false)
        plusRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!addRef.current?.contains(event.target as Node)) setMenu(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [menu])

  async function attach(list: FileList | null) {
    setMenu(false)
    plusRef.current?.focus()
    if (!list?.length) return
    setReading(true)
    setError("")
    try {
      const next: AttachedDoc[] = []
      for (const file of list) {
        if (files.some((item) => item.name === file.name) || next.some((item) => item.name === file.name)) continue
        next.push(await readDocument(file))
      }
      if (next.length) setFiles((current) => [...current, ...next])
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pude leer el documento.")
    } finally {
      setReading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !prompt.trim() || sending || reading) return
    setSending(true)
    setError("")
    try {
      const project = await createProject(name, composeIdea(prompt, category, files))
      location.hash = `proyecto/${project.id}`
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No pudimos crear el proyecto.")
      setSending(false)
    }
  }

  const remaining = PROMPT_LIMIT - prompt.length
  const ready = Boolean(name.trim() && prompt.trim()) && !reading

  return (
    <div className="blueprint">
      <a className="back" href="#proyectos">
        ← Volver a Mis proyectos
      </a>
      <h1>¿Qué app quieres construir?</h1>
      <p className="bp-lead">
        Arriba va el título y el prompt, con todo el contexto. El agente de requisitos te pregunta lo que falte y, con
        tus respuestas, armas los módulos del plano.
      </p>

      <form onSubmit={onSubmit}>
        <div className="bp-card">
          <h2>Describe el alma de tu app</h2>
          <p className="bp-kicker">
            Pega la idea como se la contarías a alguien. Este texto es el prompt que lee el agente antes de preguntar.
          </p>

          <label className="bp-label" htmlFor="bp-name">
            Título
          </label>
          <input
            id="bp-name"
            className="bp-input"
            value={name}
            maxLength={200}
            required
            placeholder="Torneos de pádel"
            onChange={(event) => setName(event.target.value)}
          />

          <label className="bp-label" htmlFor="bp-prompt">
            Prompt
          </label>
          <textarea
            id="bp-prompt"
            className="bp-prompt"
            value={prompt}
            maxLength={PROMPT_LIMIT}
            required
            placeholder='Una app para torneos de pádel donde los usuarios arman parejas, reservan canchas, ven resultados y compiten en un ranking mensual con notificaciones.'
            aria-describedby="bp-count"
            onChange={(event) => setPrompt(event.target.value)}
          />
          <div className="bp-tools">
            <div className="bp-add" ref={addRef}>
              <button
                ref={plusRef}
                type="button"
                className="bp-plus"
                aria-expanded={menu}
                aria-haspopup="menu"
                aria-controls={menuId}
                onClick={() => setMenu((open) => !open)}
              >
                <span className="bp-plus-icon" aria-hidden="true">
                  +
                </span>
                Agregar
              </button>
              {menu && (
                <div className="bp-menu" id={menuId} role="menu">
                  <button type="button" role="menuitem" onClick={() => fileRef.current?.click()}>
                    Adjuntar documentos
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setCategoriesOpen(true)
                      setMenu(false)
                      plusRef.current?.focus()
                    }}
                  >
                    Seleccionar categoría
                  </button>
                </div>
              )}
            </div>
            <span id="bp-count" className={remaining < 120 ? "bp-count is-low" : "bp-count"}>
              {count.format(prompt.length)} / {count.format(PROMPT_LIMIT)}
            </span>
          </div>
          <input
            ref={fileRef}
            type="file"
            hidden
            multiple
            accept=".txt,.md,.markdown,.csv,.json,.log,text/plain"
            onChange={(event) => void attach(event.target.files)}
          />

          {files.length > 0 && (
            <ul className="bp-files">
              {files.map((file) => (
                <li key={file.name}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    aria-label={`Quitar ${file.name}`}
                    onClick={() => setFiles((current) => current.filter((item) => item.name !== file.name))}
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          )}

          {categoriesOpen && (
            <div>
              <h3 className="bp-label" id="bp-cat-title">
                Seleccionar categoría
              </h3>
              <div className="bp-cats" role="group" aria-labelledby="bp-cat-title">
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="bp-cat"
                    aria-pressed={category === item.id}
                    onClick={() => setCategory(item.id)}
                  >
                    {CAT_ICON[item.id]}
                    {item.label}
                  </button>
                ))}
              </div>
              {category && (
                <button type="button" className="bp-clear" onClick={() => setCategory(null)}>
                  Quitar categoría
                </button>
              )}
            </div>
          )}

          <p className="bp-flow">
            <span>Plano</span>
            <b>Tu idea: {name.trim() || "sin título"}</b>
            <span aria-hidden="true">→</span>
            <span>{categoryLabel(category) ?? "sin categoría"}</span>
            <span aria-hidden="true">→</span>
            <span className="bp-agt">[AGT-01] Preguntará lo que falte</span>
          </p>
        </div>

        {error && (
          <p className="form-error" role="alert" style={{ marginTop: 14 }}>
            {error}
          </p>
        )}

        <div className="bp-foot">
          <p>
            <span className="bp-dot" aria-hidden="true" />
            El Agente de Requisitos estructurará tu arquitectura basándose en este plano.
          </p>
          <button className="btn bp-send" type="submit" disabled={!ready || sending} aria-busy={sending || undefined}>
            {sending ? "Creando el plano…" : reading ? "Leyendo documentos…" : "Crear plano y enviar a agentes"}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </form>
    </div>
  )
}
