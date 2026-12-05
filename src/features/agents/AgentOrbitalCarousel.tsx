import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
} from "framer-motion"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

type Agent = {
  id: string
  name: string
  role: string
  status: "Trabajando ahora" | "Después del MVP"
  description: string
  badges: [string, string, string]
  image: string
  /** Placeholder colours, used until the PNG exists. */
  tint: [string, string]
}

export const AGENTS: Agent[] = [
  {
    id: "01",
    name: "REQUISITOS",
    role: "Requirements Agent",
    status: "Trabajando ahora",
    description: "Lee tu idea, pregunta lo que falta y redacta qué debe hacer la app antes de escribir una sola línea.",
    badges: ["Activo", "Preguntas guiadas", "Requisitos claros"],
    image: "/planets/01-requisitos.png",
    tint: ["#c4b5fd", "#6d28d9"],
  },
  {
    id: "02",
    name: "INVESTIGACIÓN",
    role: "Research Agent",
    status: "Después del MVP",
    description: "Busca cómo resuelven lo mismo otras apps y trae ideas probadas para tu proyecto.",
    badges: ["Referencias", "Análisis", "Benchmark"],
    image: "/planets/02-investigacion.png",
    tint: ["#7dd3fc", "#1d4ed8"],
  },
  {
    id: "03",
    name: "ARQUITECTURA",
    role: "Architecture Agent",
    status: "Después del MVP",
    description: "Elige las pantallas, los datos y las piezas técnicas que sostienen la app.",
    badges: ["Pantallas", "Modelo de datos", "Stack"],
    image: "/planets/03-arquitectura.png",
    tint: ["#a78bfa", "#2e1065"],
  },
  {
    id: "04",
    name: "DESARROLLO",
    role: "Development Agent",
    status: "Después del MVP",
    description: "Escribe el código de cada pantalla siguiendo los requisitos y la arquitectura aprobados.",
    badges: ["Código", "Componentes", "API"],
    image: "/planets/04-desarrollo.png",
    tint: ["#f0abfc", "#581c87"],
  },
  {
    id: "05",
    name: "QA & SEGURIDAD",
    role: "QA & Security Agent",
    status: "Después del MVP",
    description: "Prueba la app y revisa su seguridad antes de entregártela.",
    badges: ["Pruebas", "Seguridad", "Entrega"],
    image: "/planets/05-qa-seguridad.png",
    tint: ["#ddd6fe", "#4c1d95"],
  },
]

const AUTOPLAY_MS = 5000
const SPRING = { type: "spring", stiffness: 180, damping: 22, mass: 1 } as const

/** Position on the orbit for each offset from the active planet (desktop values, scaled on small screens). */
const SLOTS: Record<number, { x: number; y: number; scale: number; zIndex: number; opacity: number; blur: number }> = {
  [-2]: { x: -580, y: -120, scale: 0.25, zIndex: 10, opacity: 0, blur: 0 },
  [-1]: { x: -340, y: -60, scale: 0.52, zIndex: 20, opacity: 0.75, blur: 1.5 },
  [0]: { x: 0, y: 0, scale: 1, zIndex: 30, opacity: 1, blur: 0 },
  [1]: { x: 340, y: -60, scale: 0.52, zIndex: 20, opacity: 0.75, blur: 1.5 },
  [2]: { x: 580, y: -120, scale: 0.25, zIndex: 10, opacity: 0, blur: 0 },
}

/** Signed distance from the active index on a 5-item ring: -2…2. */
function offsetOf(index: number, active: number, count: number) {
  const half = Math.floor(count / 2)
  return ((index - active + count + half) % count) - half
}

/** Shrinks the orbit on narrow screens so the side planets stay in view. */
function useOrbitScale() {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const update = () => setScale(Math.min(1, Math.max(0.42, window.innerWidth / 1280)))
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])
  return scale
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
  const orbit = useOrbitScale()
  const [rootRef, inView] = useInView<HTMLDivElement>()

  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [playing, setPlaying] = useState(!reduceMotion)
  const [broken, setBroken] = useState<Record<string, boolean>>({})
  const dragged = useRef(false)

  const go = useCallback(
    (step: number) => {
      setDirection(step > 0 ? 1 : -1)
      setActive((i) => (i + step + count) % count)
    },
    [count],
  )
  const goTo = useCallback(
    (index: number) => {
      const off = offsetOf(index, active, count)
      if (off !== 0) go(off)
    },
    [active, count, go],
  )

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

  // Mouse parallax: planet moves ±15px against the cursor, the giant word ±6px.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 20 })
  const sy = useSpring(my, { stiffness: 120, damping: 20 })
  const planetX = useTransform(sx, [-1, 1], [15, -15])
  const planetY = useTransform(sy, [-1, 1], [15, -15])
  const wordX = useTransform(sx, [-1, 1], [6, -6])
  const wordY = useTransform(sy, [-1, 1], [6, -6])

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

  const onRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " && e.target === e.currentTarget) {
      e.preventDefault()
      setPlaying((p) => !p)
    }
  }

  const agent = agents[active]
  const planetSize = Math.round(460 * orbit)
  const transition = reduceMotion ? { duration: 0 } : SPRING

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Agentes de KHAORD"
      tabIndex={-1}
      onKeyDown={onRootKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative isolate h-[calc(100svh-68px)] min-h-[640px] w-full overflow-hidden bg-[#08070E] text-zinc-100 outline-none"
    >
      {/* Backdrop: purple core + cosmic grid in perspective */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(60% 55% at 50% 52%, rgba(91,33,182,0.38), rgba(8,7,14,0) 70%)" }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[62%] [perspective:700px]">
        <div
          className="absolute inset-x-[-50%] bottom-[-10%] h-[160%] origin-bottom [transform:rotateX(62deg)]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(168,85,247,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.08) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
            WebkitMaskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
          }}
        />
      </div>

      {/* Stage origin: the active planet's centre */}
      <div className="absolute left-1/2 top-[54%]">
        {/* Orbit path through the five slots (z 5) */}
        <svg
          aria-hidden
          className="pointer-events-none absolute overflow-visible"
          style={{ zIndex: 5, filter: "drop-shadow(0 0 6px rgba(139,92,246,0.7))" }}
          width="1"
          height="1"
        >
          <path
            d={orbitPath(orbit)}
            fill="none"
            stroke="#8B5CF6"
            strokeOpacity={0.35}
            strokeWidth={1.5}
            transform={`translate(0 ${planetSize * 0.18})`}
          />
          <path
            d={orbitPath(orbit * 1.12)}
            fill="none"
            stroke="#8B5CF6"
            strokeOpacity={0.14}
            strokeWidth={1}
            strokeDasharray="2 10"
            transform={`translate(0 ${planetSize * 0.24})`}
          />
        </svg>

        {/* Giant word behind the planet (z 15) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0"
          style={{ zIndex: 15, x: wordX, y: wordY }}
        >
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={agent.id}
              custom={direction}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: `calc(-50% + ${d * 120}px)` }),
                center: { opacity: 1, x: "-50%" },
                exit: (d: number) => ({ opacity: 0, x: `calc(-50% + ${d * -120}px)` }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 -translate-y-[62%] select-none whitespace-nowrap text-[11vw] font-black leading-none tracking-tighter text-purple-200/15"
            >
              {agent.name}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Planets */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragStart={() => (dragged.current = true)}
          onDragEnd={onDragEnd}
          className="absolute left-0 top-0 touch-pan-y"
          style={{ zIndex: 20 }}
        >
          {agents.map((a, i) => {
            const off = offsetOf(i, active, count)
            const slot = SLOTS[off] ?? SLOTS[0]
            const isActive = off === 0
            return (
              <motion.button
                key={a.id}
                type="button"
                aria-label={isActive ? `${a.name}, agente activo` : `Ver agente ${a.name}`}
                aria-current={isActive ? "true" : undefined}
                tabIndex={Math.abs(off) === 1 ? 0 : -1}
                disabled={Math.abs(off) === 2}
                onClick={() => !dragged.current && goTo(i)}
                initial={false}
                animate={{
                  x: slot.x * orbit,
                  y: slot.y * orbit,
                  scale: slot.scale,
                  opacity: slot.opacity,
                  filter: `blur(${slot.blur}px)`,
                }}
                transition={transition}
                className="absolute cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:[&>div]:drop-shadow-[0_0_24px_rgba(167,139,250,0.9)]"
                style={{
                  width: planetSize,
                  height: planetSize,
                  left: -planetSize / 2,
                  top: -planetSize / 2,
                  zIndex: slot.zIndex,
                  pointerEvents: Math.abs(off) === 2 ? "none" : "auto",
                  cursor: isActive ? "grab" : "pointer",
                }}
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
                        className="pointer-events-none h-full w-full select-none object-contain"
                        style={{
                          maskImage: "radial-gradient(closest-side, #000 52%, transparent 88%)",
                          WebkitMaskImage: "radial-gradient(closest-side, #000 52%, transparent 88%)",
                        }}
                      />
                    )}
                  </motion.div>
                </motion.div>
              </motion.button>
            )
          })}
        </motion.div>
      </div>

      {/* Top-left: number, name, role */}
      <div className="absolute left-6 top-6 z-40 max-w-[60vw] sm:left-10 sm:top-10">
        <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-purple-500/30 bg-white/5 px-3 py-1 font-mono text-xs tracking-widest text-purple-200 backdrop-blur-md">
          <span>
            {agent.id} / {String(count).padStart(2, "0")}
          </span>
          <span className="h-3 w-px bg-purple-500/40" />
          <span className="inline-flex items-center gap-2 text-zinc-300">
            <span
              className={
                agent.status === "Trabajando ahora"
                  ? "h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  : "h-1.5 w-1.5 rounded-full bg-zinc-500"
              }
            />
            {agent.status}
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
          >
            <div aria-live="polite" className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {agent.name}
            </div>
            <div className="mt-1 text-sm text-zinc-400 sm:text-base">{agent.role}</div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom-left: controls */}
      <div className="absolute bottom-6 left-6 z-40 flex items-center gap-1 rounded-full border border-purple-500/30 bg-white/5 p-1 backdrop-blur-md sm:bottom-10 sm:left-10">
        <PillButton onClick={() => go(-1)} label="Agente anterior">
          <span aria-hidden>‹</span>
          <span className="hidden sm:inline">Anterior</span>
        </PillButton>
        <PillButton onClick={() => setPlaying((p) => !p)} label={playing ? "Pausar autoplay" : "Reanudar autoplay"}>
          {playing ? <PauseIcon /> : <PlayIcon />}
          <span className="hidden sm:inline">{playing ? "Pausar" : "Reanudar"}</span>
        </PillButton>
        <PillButton onClick={() => go(1)} label="Agente siguiente">
          <span className="hidden sm:inline">Siguiente</span>
          <span aria-hidden>›</span>
        </PillButton>
      </div>

      {/* Bottom-right: badges + description */}
      <div className="absolute bottom-24 right-6 z-40 flex max-w-md flex-col items-end gap-3 text-right sm:bottom-10 sm:right-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="flex flex-col items-end gap-3"
          >
            <ul className="m-0 flex list-none flex-wrap justify-end gap-2 p-0">
              {agent.badges.map((b) => (
                <li
                  key={b}
                  className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-100"
                >
                  {b}
                </li>
              ))}
            </ul>
            <p className="max-w-md text-sm text-zinc-400">{agent.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Smooth curve through the slot centres, slightly extended past the far slots. */
function orbitPath(k: number) {
  const pts = [
    [-760, -175],
    [-580, -120],
    [-340, -60],
    [0, 0],
    [340, -60],
    [580, -120],
    [760, -175],
  ].map(([x, y]) => [x * k, y * k])
  // Catmull-Rom → cubic Bézier
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const [p1, p2] = [pts[i], pts[i + 1]]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`
  }
  return d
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

function PillButton({ onClick, label, children }: { onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-4 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400 active:scale-[0.97]"
    >
      {children}
    </button>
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
