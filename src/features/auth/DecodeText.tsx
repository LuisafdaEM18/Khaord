import { useEffect, useState } from "react"

const GLYPHS = "#%&*+=?/<>[]{}01"
const FRAMES = 14
const STEP_MS = 20

/** Same glyph lock as “Caos → creación”, squeezed into 280ms so a form switch stays usable. */
export function DecodeText({ text, play }: { text: string; play: boolean }) {
  const [visual, setVisual] = useState(text)
  const [decoding, setDecoding] = useState(false)

  useEffect(() => {
    setVisual(text)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!play || reduce) {
      setDecoding(false)
      return
    }

    const chars = [...text]
    let frame = 0
    let timer = 0
    setDecoding(true)

    const tick = () => {
      const fixed = Math.round((frame / FRAMES) * chars.length)
      setVisual(
        chars
          .map((char, index) => {
            if (char === " " || index < fixed) return char
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          })
          .join(""),
      )
      if (frame++ < FRAMES) timer = window.setTimeout(tick, STEP_MS)
      else {
        setVisual(text)
        setDecoding(false)
      }
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [text, play])

  const finalChars = [...text]
  return (
    <span className={decoding ? "auth-decode is-on" : "auth-decode"}>
      <span className="auth-decode-real">{text}</span>
      {decoding && (
        <span className="auth-decode-face" aria-hidden="true">
          {[...visual].map((char, index) =>
            char === " " || char === finalChars[index] ? (
              char
            ) : (
              <span className="x" key={index}>
                {char}
              </span>
            ),
          )}
        </span>
      )}
    </span>
  )
}
