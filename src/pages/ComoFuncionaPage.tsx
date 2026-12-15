import { useEffect } from "react"
import { useSession } from "../shared/api/session"
import { StageCards } from "../features/how-it-works/StageCards"
import { StepsTimeline } from "../features/how-it-works/StepsTimeline"
import { CtaBand } from "../shared/ui/CtaBand"
import { SiteFooter } from "../shared/ui/SiteFooter"
import { SiteNav } from "../shared/ui/SiteNav"
import "../styles/theme-term.css"
import "../styles/como-funciona.css"

const FINAL = "Caos → creación"
const GLYPHS = "#%&*+=?/<>[]{}01"

/** How KHAORD works: the four steps, one example project stage by stage, then the "Caos → creación" moment. */
export function ComoFuncionaPage({ hidden }: { hidden: boolean }) {
  const session = useSession()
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
    <div className="view theme-term" data-view="como-funciona" hidden={hidden}>
      <SiteNav current="como-funciona" variant="term" />
      <main>
        <section className="hero" aria-labelledby="h1-como">
          <div className="wrap" data-enter="">
            <div>
              <p className="tbadge">
                <span>[!] KHAORD AGENT ORCHESTRATOR v1.0.0</span>
                <span className="tbadge-trail" aria-hidden="true" />
              </p>
              <h1 id="h1-como" tabIndex={-1}>
                De una frase a una app, paso a paso.
              </h1>
              <p className="lede">
                Escribes tu idea en lenguaje natural. El orquestador la reparte entre los agentes y cada uno le entrega su
                parte al siguiente: requisitos, investigación, arquitectura, código y pruebas.
              </p>
              <div className="hero-ctas">
                <a className="btn btn--primary" href={session ? "#proyectos" : "#registro"}>
                  {session ? "Ir a mis proyectos" : "Crear mi primer proyecto"} <span className="arr" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--line" href="#inicio">
                  Conocer a los agentes
                </a>
              </div>
              <ul className="tfacts">
                <li>100% Local con Ollama o Cloud</li>
                <li>Orquestación asíncrona</li>
                <li>Git-native</li>
              </ul>
            </div>
            <StepsTimeline />
          </div>
        </section>

        <section className="how-stages" aria-labelledby="h-stages">
          <div className="wrap">
            <header className="how-stages-head">
              <p className="tbadge">
                <span>[!] Ejemplo: torneos de pádel</span>
                <span className="tbadge-trail" aria-hidden="true" />
              </p>
              <h2 id="h-stages">Así se ve tu idea en cada etapa.</h2>
              <p className="how-stages-lede">
                Escribes tu idea en lenguaje natural y los agentes la convierten en software, validando cada paso contigo.
              </p>
            </header>
            <StageCards />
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
