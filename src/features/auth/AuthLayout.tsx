import type { ReactNode } from "react"
import type { ViewId } from "../../shared/routing/views"
import { Mark } from "../../shared/ui/Mark"
import { Orbits } from "../../shared/ui/Orbits"
import "../../styles/theme-term.css"

export function AuthLayout({
  backTo,
  quote,
  children,
}: {
  backTo: ViewId
  quote: ReactNode
  children: ReactNode
}) {
  return (
    <main className="auth theme-term">
      <div className="auth-form">
        <a className="back" href={`#${backTo}`}>
          ← Volver
        </a>
        <Mark />
        {children}
      </div>
      <aside className="auth-art" aria-hidden="true">
        <Orbits />
        <img src="/new_logo.webp" alt="" />
        <blockquote>{quote}</blockquote>
      </aside>
    </main>
  )
}
