import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react"
import { createPortal } from "react-dom"
import { AGENTS, STATUS_LABEL, agentBySlug, type Agent } from "./agents"
import "./AgentDetailPanel.css"

/** iOS-like drawer curve (animate skill: --ease-drawer). */
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

function useNarrow(query = "(max-width: 720px)") {
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [query])
  return narrow
}

type Props = {
  /** Slug of the agent to show; null keeps the panel closed. */
  slug: string | null
  onClose: () => void
  onNavigate: (slug: string) => void
  /** Where focus goes on close when the element that opened the panel is gone (the deck turned meanwhile). */
  fallbackFocus?: () => HTMLElement | null
  /** `drawer` slides in from the edge. `dialog` sits in the center, over the network. */
  variant?: "drawer" | "dialog"
}

/**
 * Detailed view of one agent: a side panel from the right on wide screens, a bottom sheet on phones.
 * Esc, the backdrop and the close button close it; focus stays inside while open and returns afterwards.
 */
export function AgentDetailPanel({ slug, onClose, onNavigate, fallbackFocus, variant = "drawer" }: Props) {
  const agent = slug ? agentBySlug(slug) : undefined
  const open = Boolean(agent)
  const reduce = useReducedMotion() ?? false
  const narrow = useNarrow()
  const panelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)

  // Remember where focus was, lock page scroll, and move focus into the panel.
  useEffect(() => {
    if (!open) return
    const active = document.activeElement
    returnTo.current = active instanceof HTMLElement && active !== document.body ? active : null
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = "hidden"
    titleRef.current?.focus({ preventScroll: true })
    return () => {
      html.style.overflow = prev
      const target = returnTo.current?.isConnected ? returnTo.current : fallbackFocus?.()
      target?.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only open/close matters here
  }, [open])

  // Moving to another agent keeps focus on the new title.
  useEffect(() => {
    if (open) titleRef.current?.focus({ preventScroll: true })
  }, [slug, open])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== "Tab" || !panelRef.current) return
    const items = panelRef.current.querySelectorAll<HTMLElement>("button, a[href], [tabindex]:not([tabindex='-1'])")
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const hidden = narrow ? { y: "100%" } : { x: "100%" }
  const shown = narrow ? { y: 0 } : { x: 0 }
  const drawerMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } }
    : { initial: hidden, animate: shown, exit: hidden, transition: { duration: 0.42, ease: EASE_DRAWER } }
  const dialogMotion = reduce
    ? {
        initial: { opacity: 0, x: "-50%", y: "-50%" },
        animate: { opacity: 1, x: "-50%", y: "-50%" },
        exit: { opacity: 0, x: "-50%", y: "-50%" },
        transition: { duration: 0.2 },
      }
    : {
        initial: { opacity: 0, x: "-50%", y: "-46%", scale: 0.98 },
        animate: { opacity: 1, x: "-50%", y: "-50%", scale: 1 },
        exit: { opacity: 0, x: "-50%", y: "-46%", scale: 0.98 },
        transition: { duration: 0.28, ease: EASE_DRAWER },
      }
  const panelMotion = variant === "dialog" ? dialogMotion : drawerMotion

  return createPortal(
    <div className="theme-term agent-panel-root">
      <AnimatePresence>
        {agent && (
          <>
            <motion.div
              key="backdrop"
              className="agent-panel-backdrop"
              aria-hidden="true"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_DRAWER }}
            />
            <motion.div
              key="panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="agent-panel-title"
              className={variant === "dialog" ? "agent-panel is-dialog" : "agent-panel"}
              onKeyDown={onKeyDown}
              {...panelMotion}
            >
              <PanelBody agent={agent} titleRef={titleRef} reduce={reduce} onClose={onClose} onNavigate={onNavigate} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  )
}

function PanelBody({
  agent,
  titleRef,
  reduce,
  onClose,
  onNavigate,
}: {
  agent: Agent
  titleRef: RefObject<HTMLHeadingElement | null>
  reduce: boolean
  onClose: () => void
  onNavigate: (slug: string) => void
}) {
  const index = AGENTS.indexOf(agent)
  const prev = AGENTS[(index - 1 + AGENTS.length) % AGENTS.length]
  const next = AGENTS[(index + 1) % AGENTS.length]
  const from = index > 0 ? AGENTS[index - 1] : null
  const to = index < AGENTS.length - 1 ? AGENTS[index + 1] : null
  const { detail } = agent

  return (
    <>
      <header className="agent-panel-head">
        <span className="agent-panel-id">[{agent.id}]</span>
        <span className={`agent-panel-status is-${agent.status}`}>{STATUS_LABEL[agent.status]}</span>
        <button type="button" className="agent-panel-close" onClick={onClose} aria-label="Cerrar detalle del agente">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={agent.slug}
          className="agent-panel-scroll"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.15, ease: "easeOut" }}
        >
          <h2 id="agent-panel-title" ref={titleRef} tabIndex={-1} className="agent-panel-title">
            {agent.name}
          </h2>
          <p className="agent-panel-role">
            {agent.role} · {agent.model}
          </p>
          <p className="agent-panel-what">{detail.what}</p>
          {agent.status === "planned" && (
            <p className="agent-panel-note">Este agente llega después del MVP. Así es como va a trabajar.</p>
          )}

          <div className="agent-panel-io">
            <section>
              <h3>Recibe</h3>
              <ul>
                {detail.receives.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3>Entrega</h3>
              <ul>
                {detail.delivers.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="agent-panel-block">
            <h3>Cómo trabaja</h3>
            <ol className="agent-panel-steps">
              {detail.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="agent-panel-block">
            <h3>Ejemplo</h3>
            <div className="agent-panel-example">
              <p className="agent-panel-input">{detail.example.input}</p>
              <ul>
                {detail.example.output.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="agent-panel-block">
            <h3>En el flujo</h3>
            <p className="agent-panel-flow">
              {from ? (
                <>
                  Recibe el trabajo de <strong>{from.name}</strong>
                </>
              ) : (
                <>Empieza con tu idea</>
              )}
              {" · "}
              {to ? (
                <>
                  se lo entrega a <strong>{to.name}</strong>
                </>
              ) : (
                <>te entrega la app</>
              )}
            </p>
          </section>
        </motion.div>
      </AnimatePresence>

      <footer className="agent-panel-foot">
        <button type="button" className="agent-panel-nav" onClick={() => onNavigate(prev.slug)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          <span>
            <small>Anterior</small>
            {prev.name}
          </span>
        </button>
        <button type="button" className="agent-panel-nav agent-panel-nav--next" onClick={() => onNavigate(next.slug)}>
          <span>
            <small>Siguiente</small>
            {next.name}
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </footer>
    </>
  )
}
