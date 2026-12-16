import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AGENTS } from "../agents/agents"
import { clearSession, useSession } from "../../shared/api/session"
import { Mark } from "../../shared/ui/Mark"
import { listProjects } from "./api"
import { ProjectBackdrop } from "./ProjectBackdrop"

type ShellCurrent = "proyectos" | "nuevo-proyecto" | "agentes"

const availableAgents = AGENTS.filter((agent) => agent.status === "available").length
const SIDEBAR_KEY = "khaord.sidebar"
const SIDEBAR_EVENT = "khaord:sidebar"

export function AppShell({ current, children }: { current?: ShellCurrent; children: ReactNode }) {
  const session = useSession()
  const name = session?.name || session?.email || ""
  const [count, setCount] = useState<number | null>(null)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === "collapsed")

  useEffect(() => {
    const sync = () => setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "collapsed")
    window.addEventListener(SIDEBAR_EVENT, sync)
    return () => window.removeEventListener(SIDEBAR_EVENT, sync)
  }, [])

  function toggleSidebar() {
    const next = !collapsed
    localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "open")
    setCollapsed(next)
    window.dispatchEvent(new Event(SIDEBAR_EVENT))
  }

  useEffect(() => {
    if (!session) return
    let alive = true
    const load = () => {
      listProjects()
        .then((projects) => alive && setCount(projects.length))
        .catch(() => alive && setCount(null))
    }
    load()
    window.addEventListener("hashchange", load)
    return () => {
      alive = false
      window.removeEventListener("hashchange", load)
    }
  }, [session])

  return (
    <div className={`shell${collapsed ? " is-collapsed" : ""}`}>
      <ProjectBackdrop />
      <aside className="side" aria-label="Menú">
        <div className="side-brand">
          <Mark href="#proyectos" />
          <span className="nav-version">v0.4.2-beta</span>
          <button
            type="button"
            className="side-toggle"
            aria-pressed={collapsed}
            aria-label={collapsed ? "Mostrar menú" : "Guardar menú"}
            onClick={toggleSidebar}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={collapsed ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
            </svg>
          </button>
        </div>
        <a className="item" href="#proyectos" aria-current={current === "proyectos" ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span className="item-label">Mis proyectos</span>
          {count !== null && <span className="side-count">{count}</span>}
          <span className="side-tip" aria-hidden="true">
            Mis proyectos{count !== null ? `, ${count}` : ""}
          </span>
        </a>
        <a className="item" href="#nuevo-proyecto" aria-current={current === "nuevo-proyecto" ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="item-label">Nuevo proyecto</span>
          <span className="side-tip" aria-hidden="true">
            Nuevo proyecto
          </span>
        </a>
        <a className="item item--stack" href="#agentes" aria-current={current === "agentes" ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="6" cy="12" r="2.2" />
            <circle cx="12" cy="6.5" r="2.2" />
            <circle cx="18" cy="14" r="2.2" />
            <path d="M8 11.2l2.6-3.2M13.6 8.2l2.6 4" />
          </svg>
          <span className="item-copy">
            <span className="item-label">Los agentes</span>
            <small>
              {availableAgents}/{AGENTS.length} {availableAgents === 1 ? "disponible" : "disponibles"}
            </small>
          </span>
          <span className="side-tip" aria-hidden="true">
            Los agentes, {availableAgents}/{AGENTS.length} {availableAgents === 1 ? "disponible" : "disponibles"}
          </span>
        </a>
        <UserMenu name={name} email={session?.email ?? ""} collapsed={collapsed} />
      </aside>
      <main className="content">{children}</main>
    </div>
  )
}

function UserMenu({ name, email, collapsed }: { name: string; email: string; collapsed: boolean }) {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  useEffect(() => {
    if (!confirming) return
    cancelRef.current?.focus()
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = previous
    }
  }, [confirming])

  function askSignOut() {
    setOpen(false)
    setConfirming(true)
  }

  function stay() {
    setConfirming(false)
    userRef.current?.focus()
  }

  function signOut() {
    setConfirming(false)
    setOpen(false)
    clearSession()
    location.hash = "login"
  }

  function onDialogKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation()
      stay()
      return
    }
    if (event.key !== "Tab" || !dialogRef.current) return
    const items = dialogRef.current.querySelectorAll<HTMLElement>("button")
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="user-menu" ref={rootRef}>
      {open && (
        <div className="user-pop" id={menuId} role="menu">
          <a className="user-pop-item" role="menuitem" href="#inicio" onClick={() => setOpen(false)}>
            Ir al inicio
          </a>
          <button className="user-pop-item user-pop-item--out" type="button" role="menuitem" onClick={askSignOut}>
            Cerrar sesión
          </button>
        </div>
      )}
      <button
        ref={userRef}
        type="button"
        className="user"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="avatar" aria-hidden="true">
          {(name || "?").charAt(0).toUpperCase()}
        </span>
        <span className="user-name" title={email}>
          {name}
        </span>
        <span className={`user-out${open ? " is-open" : ""}`} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </span>
        {collapsed && (
          <span className="side-tip" aria-hidden="true">
            {name || "Tu cuenta"}
          </span>
        )}
      </button>
      {confirming &&
        createPortal(
          <div className="confirm-root">
            <div className="confirm-backdrop" onClick={stay} />
            <div
              ref={dialogRef}
              className="confirm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-out-title"
              onKeyDown={onDialogKey}
            >
              <h2 id="confirm-out-title">¿Cerrar sesión?</h2>
              <p>Vas a salir de tu cuenta en este navegador. Tus proyectos siguen guardados.</p>
              <div className="confirm-actions">
                <button ref={cancelRef} type="button" className="btn btn--line btn--small" onClick={stay}>
                  Seguir dentro
                </button>
                <button type="button" className="btn btn--small confirm-out" onClick={signOut}>
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
