import { useEffect } from "react"
import { AgentFlow } from "../features/requirements/AgentFlow"
import { CtaBand } from "../shared/ui/CtaBand"
import { Orbits } from "../shared/ui/Orbits"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"

const FINAL = "Caos → creación"
const GLYPHS = "#%&*+=?/<>[]{}01"

export function InicioPage({ hidden }: { hidden: boolean }) {
  useEffect(() => {
    const dec = document.getElementById("dec")
    if (!dec || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let timer = 0
    const run = () => {
      let frame = 0
      const total = FINAL.length * 3
      const tick = () => {
        const fixed = Math.floor(frame / 3)
        dec.innerHTML = [...FINAL]
          .map((char, index) => {
            if (index < fixed || char === " ") return char === "→" ? '<span class="x">→</span>' : char
            const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            return `<span class="x">${glyph}</span>`
          })
          .join("")
        if (frame++ < total) timer = window.setTimeout(tick, 40)
        else dec.innerHTML = FINAL.replace("→", '<span class="x">→</span>')
      }
      tick()
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          obs.disconnect()
          run()
        })
      },
      { threshold: 0.4 },
    )
    observer.observe(dec)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div className="view" data-view="inicio" hidden={hidden}>
      <SiteNav current="inicio" />
      <main>
        <section className="hero" aria-labelledby="h1">
          <Orbits />
          <div className="wrap" data-enter="">
            <div>
              <h1 id="h1" tabIndex={-1}>
                Tu app web, armada por <span className="glow">agentes de IA</span>
              </h1>
              <p className="lede">
                Escribe la idea en una frase. Un equipo de agentes pregunta lo que falta, fija los requisitos y te los deja
                aprobar.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <a className="btn btn--primary" href="#registro">
                  Crear mi primer proyecto <span className="arr" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--line" href="#agentes">
                  Conocer a los agentes
                </a>
              </div>
              <p className="fact">
                <b>Modelos locales con Ollama.</b> Tus ideas se procesan en tu servidor.
              </p>
            </div>
            <AgentFlow />
          </div>
        </section>

        <section className="moment" aria-labelledby="h-moment">
          <div className="wrap">
            <h2 id="h-moment" className="decode" data-final={FINAL}>
              <span id="dec">{FINAL}</span>
            </h2>
            <p className="muted">Una frase desordenada entra. Sale una lista de requisitos que puedes leer, cambiar y aprobar.</p>
          </div>
        </section>

        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  )
}
