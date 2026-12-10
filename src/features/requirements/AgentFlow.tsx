import { useEffect } from "react"

const IDEA = "quiero una app para organizar torneos de pádel con mis amigos, que lleve el ranking sola"

const CHIPS = [
  { id: "REQ 01", label: "Crear torneo" },
  { id: "REQ 02", label: "Ranking automático" },
  { id: "REQ 03", label: "Invitar por enlace" },
  { id: "PREG", label: "¿Cuenta o enlace?" },
]

export function AgentFlow() {
  useEffect(() => {
    const typed = document.getElementById("typed")
    const clock = document.getElementById("clock")
    if (!typed || !clock) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const chips = [...document.querySelectorAll<HTMLElement>("#out .chip")]
    const node = (i: number) => document.getElementById(`n${i}`)
    const path = (i: number) => document.getElementById(`p${i}`) as SVGPathElement | null
    const dot = (i: number) => document.getElementById(`d${i}`) as SVGCircleElement | null

    const setNode = (i: number, cls: string, txt: string) => {
      const n = node(i)
      if (!n) return
      n.classList.remove("busy", "done")
      if (cls) n.classList.add(cls)
      const status = n.querySelector(".st")
      if (status) status.textContent = txt
    }

    let alive = true
    const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

    const pulse = (i: number, ms = 700) =>
      new Promise<void>((resolve) => {
        const line = path(i)
        const point = dot(i)
        if (!line || !point) {
          resolve()
          return
        }
        const length = line.getTotalLength()
        let started: number | undefined
        line.classList.add("on")
        point.style.opacity = "1"
        const step = (time: number) => {
          if (!alive) {
            resolve()
            return
          }
          if (started === undefined) started = time
          const k = Math.min((time - started) / ms, 1)
          const at = line.getPointAtLength(length * k)
          point.setAttribute("cx", String(at.x))
          point.setAttribute("cy", String(at.y))
          if (k < 1) requestAnimationFrame(step)
          else {
            point.style.opacity = "0"
            resolve()
          }
        }
        requestAnimationFrame(step)
      })

    let sec = 0
    const timer = window.setInterval(() => {
      sec += 1
      clock.textContent = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`
    }, 1000)

    const cycle = async () => {
      if (!alive) return
      typed.textContent = ""
      chips.forEach((chip) => chip.classList.remove("in"))
      ;[0, 1, 2, 3].forEach((i) => path(i)?.classList.remove("on"))
      setNode(0, "", "espera")
      ;[1, 2, 3].forEach((i) => setNode(i, "", "espera"))
      for (const ch of IDEA) {
        if (!alive) return
        typed.textContent += ch
        await wait(28)
      }
      if (!alive) return
      await pulse(0)
      setNode(0, "busy", "repartiendo")
      await Promise.all([pulse(1), pulse(2, 900), pulse(3, 1100)])
      if (!alive) return
      setNode(0, "done", "listo")
      ;[1, 2, 3].forEach((i) => setNode(i, "busy", "pensando"))
      await wait(900)
      if (!alive) return
      setNode(2, "done", "3 fuentes")
      chips[0]?.classList.add("in")
      await wait(500)
      setNode(1, "done", "3 requisitos")
      chips[1]?.classList.add("in")
      await wait(250)
      chips[2]?.classList.add("in")
      await wait(500)
      setNode(3, "done", "1 duda")
      chips[3]?.classList.add("in")
      await wait(4200)
      if (alive) void cycle()
    }

    if (reduce) {
      typed.textContent = IDEA
      chips.forEach((chip) => chip.classList.add("in"))
      ;[0, 1, 2, 3].forEach((i) => setNode(i, "done", "listo"))
    } else {
      void cycle()
    }

    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [])

  return (
    <div className="app" role="img" aria-label="Una idea entra, el orquestador la reparte y los agentes devuelven requisitos">
      <div className="app-bar">
        <span>
          <b>Torneos de pádel</b>, proyecto nuevo
        </span>
        <span className="mono" id="clock">
          00:05
        </span>
      </div>
      <div className="app-body">
        <div className="prompt">
          <span className="mono" style={{ color: "var(--accent)" }}>
            idea&gt;
          </span>
          <span>
            <span id="typed">{IDEA}</span>
            <span className="caret" />
          </span>
        </div>
        <div className="flow" id="flow">
          <svg viewBox="0 0 600 236" preserveAspectRatio="none" aria-hidden="true">
            <path id="p0" d="M300 0 V60" className="on" />
            <path id="p1" d="M300 92 C300 140 100 120 100 176" className="on" />
            <path id="p2" d="M300 92 V176" className="on" />
            <path id="p3" d="M300 92 C300 140 500 120 500 176" className="on" />
            <circle className="pulse" r="4" id="d0" cx="300" cy="60" style={{ opacity: 0 }} />
            <circle className="pulse" r="4" id="d1" cx="100" cy="176" style={{ opacity: 0 }} />
            <circle className="pulse" r="4" id="d2" cx="300" cy="176" style={{ opacity: 0 }} />
            <circle className="pulse" r="4" id="d3" cx="500" cy="176" style={{ opacity: 0 }} />
          </svg>
          <div className="node core done" style={{ left: "50%", top: "32%" }} id="n0">
            <img src="/new_logo.webp" alt="" />
            Orquestador <span className="st">listo</span>
          </div>
          <div className="node busy" style={{ left: "16.6%", top: "85%" }} id="n1">
            <span className="spin" />
            Requisitos <span className="st">pensando</span>
          </div>
          <div className="node done" style={{ left: "50%", top: "85%" }} id="n2">
            <span className="spin" />
            Investigación <span className="st">3 fuentes</span>
          </div>
          <div className="node busy" style={{ left: "83.3%", top: "85%" }} id="n3">
            <span className="spin" />
            Arquitectura <span className="st">pensando</span>
          </div>
        </div>
        <div className="out" id="out">
          {CHIPS.map((chip) => (
            <span key={chip.id} className="chip">
              <b>{chip.id}</b>
              {chip.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
