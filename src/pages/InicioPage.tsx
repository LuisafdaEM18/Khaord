import { useEffect } from "react"
import { OrchestratorTerminal } from "../features/requirements/OrchestratorTerminal"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"
import "../styles/theme-term.css"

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
    <div className="view theme-term" data-view="inicio" hidden={hidden}>
      <SiteNav current="inicio" variant="term" />
      <main>
        <section className="hero" aria-labelledby="h1">
          <div className="wrap" data-enter="">
            <div>
              <p className="tbadge">
                <span>[!] KHAORD AGENT ORCHESTRATOR v1.0.0</span>
                <span className="tbadge-trail" aria-hidden="true" />
              </p>
              <h1 id="h1" tabIndex={-1}>
                Tu app web, armada por agentes de IA.
              </h1>
              <p className="lede">
                Define tu idea en lenguaje natural. Un equipo de agentes autónomos investiga, diseña la arquitectura, escribe
                código y despliega tu aplicación en segundos.
              </p>
              <div className="hero-ctas">
                <a className="btn btn--primary" href="#registro">
                  Crear mi primer proyecto <span className="arr" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--line" href="#agentes">
                  <svg className="btn-ico" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5M9 13h6M9 17h6" />
                  </svg>
                  Ver documentación terminal
                </a>
              </div>
              <ul className="tfacts">
                <li>100% Local con Ollama o Cloud</li>
                <li>Orquestación asíncrona</li>
                <li>Git-native</li>
              </ul>
            </div>
            <OrchestratorTerminal />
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
