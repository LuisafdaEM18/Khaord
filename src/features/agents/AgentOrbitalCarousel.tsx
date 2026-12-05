import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
} from "framer-motion"
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"

type Agent = {
  id: string
  /** Label under the planet and card title. */
  name: string
  role: string
  status: "Trabajando ahora" | "Después del MVP"
  description: string
  badges: [string, string, string]
  image: string
  icon: ReactNode
  /** Placeholder colours, used until the PNG exists. */
  tint: [string, string]
}

const iconProps = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

export const AGENTS: Agent[] = [
  {
    id: "01",
    name: "Requisitos",
    role: "Requirements Agent",
    status: "Trabajando ahora",
    description: "Lee tu idea, pregunta lo que falta y redacta qué debe hacer la app antes de escribir una sola línea.",
    badges: ["Preguntas guiadas", "Requisitos claros", "Aprobación"],
    image: "/planets/01-requisitos.webp",
    tint: ["#c4b5fd", "#6d28d9"],
    icon: (
      <svg {...iconProps}>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V3h6v1M8.5 10l1.5 1.5L13 8.5M8.5 15.5l1.5 1.5 3-3" />
      </svg>
    ),
  },
  {
    id: "02",
    name: "Investigación",
    role: "Research Agent",
    status: "Después del MVP",
    description: "Busca cómo resuelven lo mismo otras apps y trae ideas probadas para tu proyecto.",
    badges: ["Referencias", "Análisis", "Benchmark"],
    image: "/planets/02-investigacion.webp",
    tint: ["#7dd3fc", "#1d4ed8"],
    icon: (
      <svg {...iconProps}>
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="M15 15l5 5M8 10.5a2.5 2.5 0 0 1 2.5-2.5" />
      </svg>
    ),
  },
  {
    id: "03",
    name: "Arquitectura",
    role: "Architecture Agent",
    status: "Después del MVP",
    description: "Diseña la estructura de tu app: define las pantallas, el modelo de datos y las bases técnicas.",
    badges: ["Pantallas", "Modelo de datos", "Stack"],
    image: "/planets/03-arquitectura.webp",
    tint: ["#a78bfa", "#2e1065"],
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
        <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
      </svg>
    ),
  },
  {
    id: "04",
    name: "Desarrollo",
    role: "Development Agent",
    status: "Después del MVP",
    description: "Escribe el código de cada pantalla siguiendo los requisitos y la arquitectura aprobados.",
    badges: ["Código", "Componentes", "API"],
    image: "/planets/04-desarrollo.webp",
    tint: ["#f0abfc", "#581c87"],
    icon: (
      <svg {...iconProps}>
        <path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14" />
      </svg>
    ),
  },
  {
    id: "05",
    name: "QA & Seguridad",
    role: "QA & Security Agent",
    status: "Después del MVP",
    description: "Prueba la app y revisa su seguridad antes de entregártela.",
    badges: ["Pruebas", "Seguridad", "Entrega"],
    image: "/planets/05-qa-seguridad.webp",
    tint: ["#ddd6fe", "#4c1d95"],
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z" />
        <path d="M9 12l2 2 4-4.5" />
      </svg>
    ),
  },
]

const AUTOPLAY_MS = 5000
const SPRING = { type: "spring", stiffness: 180, damping: 22, mass: 1 } as const

type Slot = { x: number; y: number; scale: number; opacity: number; zIndex: number }

/** Slot for each offset from the active planet; x is a fraction of `reach`, the far planets' distance. */
function slotFor(offset: number, narrow: boolean): Slot {
  const abs = Math.abs(offset)
  const side = Math.sign(offset)
  if (abs === 0) return { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 30 }
  if (abs === 1) return { x: side * (narrow ? 0.62 : 0.52), y: 8, scale: 0.66, opacity: 0.9, zIndex: 20 }
  return { x: side, y: 12, scale: 0.58, opacity: narrow ? 0 : 0.75, zIndex: 10 }
}

/** Signed distance from the active index on a ring: -2…2 for five items. */
function offsetOf(index: number, active: number, count: number) {
  const half = Math.floor(count / 2)
  return ((index - active + count + half) % count) - half
}

/** Width of the element, kept current on resize. */
function useWidth<T extends Element>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(1280)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/** True while the element is on screen (false while its view is `hidden`). */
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

export function AgentOrbitalCarousel({ agents = AGENTS }: { agents?: Agent[] }) {
  const count = agents.length
  const reduceMotion = useReducedMotion() ?? false
  const [rootRef, inView] = useInView<HTMLDivElement>()
  const [stageRef, stageWidth] = useWidth<HTMLDivElement>()

  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(!reduceMotion)
  const [broken, setBroken] = useState<Record<string, boolean>>({})
  const dragged = useRef(false)

  const go = useCallback((step: number) => setActive((i) => (i + step + count) % count), [count])
  const goTo = useCallback(
    (index: number) => {
      const off = offsetOf(index, active, count)
      if (off !== 0) go(off)
    },
    [active, count, go],
  )

  // Offsets from the previous render, to spot a planet wrapping from one end of the row to the other.
  const offsets = agents.map((_, i) => offsetOf(i, active, count))
  const prevOffsets = useRef(offsets)
  useEffect(() => {
    prevOffsets.current = offsets
  })

  // Autoplay: only while visible and not paused. Changing slide restarts the timer.
  useEffect(() => {
    if (!playing || !inView) return
    const t = window.setTimeout(() => go(1), AUTOPLAY_MS)
    return () => window.clearTimeout(t)
  }, [playing, inView, active, go])

  // Arrow keys anywhere on the page while the carousel is on screen.
  useEffect(() => {
    if (!inView) return
    const onKey = (e: globalThis.KeyboardEvent) => {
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

  // Mouse parallax on the active planet: ±15px against the cursor.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 20 })
  const sy = useSpring(my, { stiffness: 120, damping: 20 })
  const planetX = useTransform(sx, [-1, 1], [15, -15])
  const planetY = useTransform(sy, [-1, 1], [15, -15])

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
    my.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const onPointerLeave = () => {
    mx.set(0)
    my.set(0)
  }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1)
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1)
    window.setTimeout(() => (dragged.current = false), 0)
  }

  const agent = agents[active]
  const narrow = stageWidth < 640
  const frame = Math.round(narrow ? stageWidth * 0.62 : Math.min(400, stageWidth * 0.29))
  const stageHeight = Math.round(frame * 0.8 + 56)
  // Far planets sit just inside the arrows: half the stage, minus the arrow lane, minus their body radius.
  const reach = narrow ? stageWidth * 0.55 : stageWidth / 2 - 72 - frame * 0.58 * 0.3
  const transition = reduceMotion ? { duration: 0 } : SPRING

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Agentes de KHAORD"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative isolate flex min-h-[calc(100svh-68px)] w-full flex-col items-center overflow-hidden bg-[#08070E] px-4 pb-10 pt-10 text-zinc-100 sm:pt-12"
    >
      {/* Backdrop: space image + soft purple glow behind the active planet */}
      <img
        aria-hidden
        alt=""
        src="/backgrounds/agentes-espacio.webp"
        draggable={false}
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none object-cover"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(38% 34% at 50% 52%, rgba(124,58,237,0.22), rgba(8,7,14,0) 70%)" }}
      />

      {/* Heading */}
      <header className="flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-white/5 px-4 py-1.5 text-sm text-purple-200 backdrop-blur-md">
          <SparkleIcon />
          Agentes KHAORD
        </span>
        <h1 className="mt-5 text-white">
          Cinco agentes,
          <br />
          <span className="bg-linear-to-r from-purple-400 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
            una sola app
          </span>
        </h1>
        <p className="mt-4 max-w-xl text-base text-zinc-300 sm:text-lg">
          Cada agente tiene un propósito, y juntos te llevan más lejos.
        </p>
      </header>

      {/* Planets */}
      <div ref={stageRef} className="relative mt-4 w-full max-w-[1500px]" style={{ height: stageHeight }}>
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragStart={() => (dragged.current = true)}
          onDragEnd={onDragEnd}
          className="absolute left-1/2 touch-pan-y"
          style={{ top: frame * 0.42 }}
        >
          {agents.map((a, i) => {
            const off = offsets[i]
            const slot = slotFor(off, narrow)
            const isActive = off === 0
            const hidden = slot.opacity === 0
            // A planet jumping from one end of the row to the other fades in at its new spot
            // instead of flying across the active one.
            const wrapped = Math.abs(off - prevOffsets.current[i]) > 2
            const move = wrapped || reduceMotion ? { duration: 0 } : SPRING
            const labelY = frame * slot.scale * 0.34 + (isActive ? 10 : 4)
            // On phones the side planets only peek in from the edges, so only the active one is named.
            const showLabel = !hidden && (isActive || !narrow)

            return (
              <motion.div
                key={a.id}
                className="absolute left-0 top-0"
                initial={false}
                animate={{ x: slot.x * reach, y: slot.y }}
                transition={move}
                style={{ zIndex: slot.zIndex }}
              >
                <motion.div
                  className="pointer-events-none absolute"
                  style={{ width: frame, height: frame, left: -frame / 2, top: -frame / 2 }}
                  initial={false}
                  animate={{ scale: slot.scale, opacity: wrapped ? [0, slot.opacity] : slot.opacity }}
                  transition={wrapped ? { scale: { duration: 0 }, opacity: { duration: 0.5 } } : transition}
                >
                  <motion.div className="h-full w-full" style={isActive ? { x: planetX, y: planetY } : undefined}>
                    <motion.div
                      className="h-full w-full"
                      animate={isActive && !reduceMotion ? { y: [-8, 8, -8] } : { y: 0 }}
                      transition={
                        isActive && !reduceMotion ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }
                      }
                    >
                      {broken[a.id] ? (
                        <PlanetPlaceholder agent={a} />
                      ) : (
                        <img
                          src={a.image}
                          alt=""
                          draggable={false}
                          onError={() => setBroken((b) => ({ ...b, [a.id]: true }))}
                          className="h-full w-full select-none object-contain"
                        />
                      )}
                    </motion.div>
                  </motion.div>

                  {/* Hit area: the planet body, not its halo */}
                  <button
                    type="button"
                    aria-label={isActive ? `${a.name}, agente activo` : `Ver agente ${a.name}`}
                    aria-current={isActive ? "true" : undefined}
                    tabIndex={hidden ? -1 : 0}
                    disabled={hidden}
                    onClick={() => !dragged.current && goTo(i)}
                    className="pointer-events-auto absolute inset-[24%] cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-purple-400/80"
                    style={{ cursor: isActive ? "grab" : "pointer", pointerEvents: hidden ? "none" : "auto" }}
                  />
                </motion.div>

                {/* Name under the planet */}
                <motion.div
                  aria-hidden
                  onClick={() => !dragged.current && !hidden && goTo(i)}
                  className="absolute left-0 top-0 flex -translate-x-1/2 cursor-pointer select-none flex-col items-center whitespace-nowrap"
                  initial={false}
                  animate={{ y: labelY, opacity: wrapped ? [0, showLabel ? 1 : 0] : showLabel ? 1 : 0 }}
                  transition={wrapped ? { y: { duration: 0 }, opacity: { duration: 0.5 } } : transition}
                >
                  <span
                    className={
                      isActive
                        ? "text-base font-semibold text-white sm:text-lg"
                        : "text-sm font-medium text-zinc-300 sm:text-base"
                    }
                  >
                    {a.name}
                  </span>
                  <motion.span
                    className="mt-2 h-0.5 rounded-full bg-purple-400 shadow-[0_0_10px_#a855f7]"
                    initial={false}
                    animate={{ width: isActive ? 56 : 0, opacity: isActive ? 1 : 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.3 }}
                  />
                </motion.div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Side arrows */}
        <ArrowButton side="left" onClick={() => go(-1)} label="Agente anterior" />
        <ArrowButton side="right" onClick={() => go(1)} label="Agente siguiente" />
      </div>

      {/* Info card */}
      <div className="relative mt-10 w-full max-w-xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={agent.id}
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-2xl border border-purple-500/25 bg-linear-to-b from-white/[0.07] to-white/[0.02] px-6 pb-9 pt-6 shadow-[0_20px_60px_-20px_rgba(124,58,237,0.45)] backdrop-blur-md sm:px-7"
          >
            <div className="flex items-start gap-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 shadow-[0_0_24px_-6px_#a855f7]">
                {agent.icon}
              </span>
              <div className="min-w-0 text-left">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-lg font-semibold text-white">{agent.name}</span>
                  <span className="font-mono text-xs text-zinc-500">
                    {agent.id} · {agent.role}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">{agent.description}</p>
                <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
                  {agent.badges.map((b) => (
                    <li
                      key={b}
                      className="rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-0.5 text-xs text-purple-100"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Status pill sitting on the card's bottom edge */}
            <span className="absolute bottom-0 left-1/2 inline-flex -translate-x-1/2 translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-purple-500/30 bg-[#140f24] px-4 py-1.5 text-sm">
              <span
                className={
                  agent.status === "Trabajando ahora"
                    ? "h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
                    : "h-2 w-2 rounded-full bg-purple-400/70"
                }
              />
              <span className={agent.status === "Trabajando ahora" ? "text-emerald-300" : "text-zinc-300"}>
                {agent.status}
              </span>
            </span>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Dots + autoplay toggle */}
      <div className="mt-10 flex items-center gap-4">
        <div className="flex items-center gap-1" role="group" aria-label="Elegir agente">
          {agents.map((a, i) => (
            <button
              key={a.id}
              type="button"
              aria-label={`Ir a ${a.name}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => goTo(i)}
              className="grid h-6 w-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0"
            >
              <span
                className={
                  i === active
                    ? "h-2.5 w-2.5 rounded-full bg-purple-400 shadow-[0_0_10px_#a855f7] transition-all"
                    : "h-2 w-2 rounded-full bg-zinc-600 transition-all hover:bg-zinc-400"
                }
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pausar autoplay" : "Reanudar autoplay"}
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-purple-500/30 bg-white/5 p-0 text-zinc-300 backdrop-blur-md transition-colors hover:text-white"
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </div>
  )
}

function ArrowButton({ side, onClick, label }: { side: "left" | "right"; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-[42%] z-40 grid h-12 w-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-purple-400/40 bg-[#0d0a18]/70 p-0 text-zinc-100 backdrop-blur-md transition-[background-color,transform] hover:bg-purple-500/20 active:scale-95 ${
        side === "left" ? "left-0 sm:left-2" : "right-0 sm:right-2"
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d={side === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function PlanetPlaceholder({ agent }: { agent: Agent }) {
  const [light, dark] = agent.tint
  return (
    <div className="relative grid h-full w-full place-items-center">
      <div
        className="absolute h-[56%] w-[56%] rounded-full"
        style={{
          background: `radial-gradient(circle at 34% 30%, #fff 0%, ${light} 18%, ${dark} 70%, #05020f 100%)`,
          boxShadow: `0 0 80px -10px ${light}, inset -18px -24px 40px rgba(5,2,15,0.6)`,
        }}
      />
      <div
        className="absolute h-[22%] w-[92%] rounded-[50%] border-2"
        style={{ borderColor: `${light}99`, transform: "rotate(-14deg)", boxShadow: `0 0 18px ${light}66` }}
      />
      <span className="relative font-mono text-sm font-bold tracking-widest text-white/80">{agent.id}</span>
    </div>
  )
}

function SparkleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2c.4 4.6 2.9 7.6 8 8.5v1c-5.1.9-7.6 3.9-8 8.5h-1c-.4-4.6-2.9-7.6-8-8.5v-1c5.1-.9 7.6-3.9 8-8.5z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <rect x="2" y="1.5" width="2.6" height="9" rx="1" />
      <rect x="7.4" y="1.5" width="2.6" height="9" rx="1" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.6-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" />
    </svg>
  )
}
