import { motion, useReducedMotion, type PanInfo } from "framer-motion"
import { useCallback, useEffect, useRef, useState } from "react"
import { AgentIllustration, type IllustrationId } from "./AgentIllustration"
import "./AgentDeck.css"

type Status = "done" | "running" | "waiting"

type Agent = {
  id: string
  art: IllustrationId
  name: string
  description: string
  status: Status
  /** Shown under side cards. */
  meta: string[]
  /** Shown as live output on the card in front. */
  log: string[]
}

const STATUS_LABEL: Record<Status, string> = { done: "Completado", running: "En curso", waiting: "Espera" }

export const AGENTS: Agent[] = [
  {
    id: "AGT-01",
    art: "requisitos",
    name: "Requisitos",
    description: "Extrae el alcance, define historias de usuario y valida viabilidad.",
    status: "done",
    meta: ["Alcance & Historias"],
    log: ["> Extrayendo casos de uso...", "> Historias de usuario: 12", "• Alcance validado"],
  },
  {
    id: "AGT-02",
    art: "arquitectura",
    name: "Arquitectura",
    description: "Diseña el esquema relacional, APIs y flujo de datos.",
    status: "done",
    meta: ["Postgres & API Specs", "Esquema generado"],
    log: ["> Modelando tablas en Postgres...", "> Definiendo endpoints REST...", "• Esquema generado: 8 tablas"],
  },
  {
    id: "AGT-03",
    art: "investigacion",
    name: "Investigación",
    description: "Analiza mercado, busca dependencias y define reglas de negocio.",
    status: "running",
    meta: ["Mercado & Dependencias"],
    log: ["> Analizando APIs de pádel...", "> Validando Librerías ELO...", "• Dependencias detectadas: 5"],
  },
  {
    id: "AGT-04",
    art: "desarrollo",
    name: "Desarrollo",
    description: "Escribe código limpio, genera modelos y conecta servicios.",
    status: "waiting",
    meta: ["React, Node, Python", "Pendiente"],
    log: ["> En cola tras Investigación...", "> Stack: React, Node, Python", "• Pendiente"],
  },
  {
    id: "AGT-05",
    art: "qa",
    name: "QA & Seguridad",
    description: "Pruebas automáticas, auditoría de vulnerabilidades y optimización.",
    status: "waiting",
    meta: ["Katalon & Security Scan"],
    log: ["> En cola tras Desarrollo...", "> Katalon & Security Scan", "• Pendiente"],
  },
]

/** The card in front starts on the one that is working. */
const START = AGENTS.findIndex((a) => a.status === "running")
const SPRING = { type: "spring", stiffness: 170, damping: 24, mass: 1 } as const
const CARD = 248

type Slot = { x: number; y: number; scale: number; rotateY: number; opacity: number; z: number }

/** Where a card sits for its distance from the front card; side cards turn their face toward the middle. */
function slotFor(offset: number, near: number, far: number, narrow: boolean): Slot {
  const abs = Math.abs(offset)
  const side = Math.sign(offset)
  if (abs === 0) return { x: 0, y: 0, scale: 1, rotateY: 0, opacity: 1, z: 30 }
  if (abs === 1) return { x: side * near, y: 22, scale: 0.92, rotateY: -side * 12, opacity: 1, z: 20 }
  return { x: side * far, y: 40, scale: 0.84, rotateY: -side * 16, opacity: narrow ? 0 : 0.92, z: 10 }
}

/** Signed distance from the front card on a ring: -2…2 for five cards. */
function offsetOf(index: number, active: number, count: number) {
  const half = Math.floor(count / 2)
  return ((index - active + count + half) % count) - half
}

function useWidth<T extends Element>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView] as const
}

export function AgentDeck() {
  const count = AGENTS.length
  const reduce = useReducedMotion() ?? false
  const [rootRef, inView] = useInView<HTMLElement>()
  const [stageRef, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState(START)
  const dragged = useRef(false)

  const go = useCallback((step: number) => setActive((i) => (i + step + count) % count), [count])
  const goTo = (index: number) => {
    const off = offsetOf(index, active, count)
    if (off !== 0) go(off)
  }

  // Previous offsets and width: a card wrapping from one end to the other, or a resize, jumps instead of flying.
  const offsets = AGENTS.map((_, i) => offsetOf(i, active, count))
  const prevOffsets = useRef(offsets)
  const prevWidth = useRef(width)
  const resized = prevWidth.current !== width
  useEffect(() => {
    prevOffsets.current = offsets
    prevWidth.current = width
  })

  useEffect(() => {
    if (!inView) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable='true']")) return
      if (e.key === "ArrowRight") go(1)
      else if (e.key === "ArrowLeft") go(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [inView, go])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1)
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1)
    window.setTimeout(() => (dragged.current = false), 0)
  }


  const narrow = width < 720
  const far = Math.min(470, width / 2 - CARD / 2 - 56)
  const near = narrow ? Math.min(width * 0.72, CARD + 24) : far * 0.53

  return (
    <section ref={rootRef} className="deck" aria-roledescription="carrusel" aria-label="Agentes de KHAORD">
      <header className="deck-head">
        <h1 className="sr-only">Agentes de KHAORD</h1>
        <p className="tbadge tbadge--center">
          <span>[!] 5 agentes autónomos trabajando en paralelo</span>
        </p>
      </header>

      <div ref={stageRef} className="deck-stage">
        <motion.div
          className="deck-track"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragStart={() => (dragged.current = true)}
          onDragEnd={onDragEnd}
        >
          {width > 0 &&
            AGENTS.map((agent, i) => {
              const off = offsets[i]
              const slot = slotFor(off, near, far, narrow)
              const front = off === 0
              const wrapped = Math.abs(off - prevOffsets.current[i]) > 2
              const transition = wrapped || resized || reduce ? { duration: 0 } : SPRING
              const hidden = slot.opacity === 0
              return (
                <motion.article
                  key={agent.id}
                  className={`deck-card is-${agent.status}${front ? " is-front" : ""}`}
                  style={{ zIndex: slot.z, width: CARD, marginLeft: -CARD / 2, transformOrigin: "50% 0%" }}
                  initial={false}
                  animate={{
                    x: slot.x,
                    y: slot.y,
                    scale: slot.scale,
                    rotateY: reduce ? 0 : slot.rotateY,
                    opacity: wrapped ? [0, slot.opacity] : slot.opacity,
                  }}
                  transition={wrapped ? { opacity: { duration: 0.4 }, default: { duration: 0 } } : transition}
                  aria-hidden={hidden || undefined}
                  onClick={() => !dragged.current && !front && goTo(i)}
                >
                  <div className="deck-card-top">
                    <span className="deck-id">[{agent.id}]</span>
                    <span className="deck-status">{STATUS_LABEL[agent.status]}</span>
                  </div>
                  <AgentIllustration id={agent.art} />
                  <h2 className="deck-name">{agent.name}</h2>
                  <p className="deck-desc">{agent.description}</p>
                  {front ? (
                    <>
                      <div className="deck-log">
                        {agent.log.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                      <div className="deck-actions">
                        <a className="deck-btn" href="#registro">
                          Ver análisis <span aria-hidden="true">→</span>
                        </a>
                        <span className="deck-model">Ollama / Llama-3</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <ul className="deck-meta">
                        {agent.meta.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="deck-hit"
                        aria-label={`Ver agente ${agent.name}`}
                        tabIndex={hidden ? -1 : 0}
                      />
                    </>
                  )}
                </motion.article>
              )
            })}
        </motion.div>

        <button type="button" className="deck-arrow deck-arrow--left" onClick={() => go(-1)} aria-label="Agente anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className="deck-arrow deck-arrow--right" onClick={() => go(1)} aria-label="Agente siguiente">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="deck-dots" role="group" aria-label="Elegir agente">
        {AGENTS.map((agent, i) => (
          <button
            key={agent.id}
            type="button"
            aria-label={`Ir a ${agent.name}`}
            aria-current={i === active ? "true" : undefined}
            onClick={() => goTo(i)}
          >
            <span />
          </button>
        ))}
      </div>
      <p className="deck-foot">• Orquestación asíncrona local vía Ollama · 5 sub-agentes coordinados</p>
      <p className="sr-only" aria-live="polite">
        {AGENTS[active].name}: {AGENTS[active].description}
      </p>
    </section>
  )
}
