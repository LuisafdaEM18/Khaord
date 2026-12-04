import type { ReactNode } from "react"
import { Mark } from "../../shared/ui/Mark"
import { Orbits } from "../../shared/ui/Orbits"

export function AuthLayout({ quote, children }: { quote: ReactNode; children: ReactNode }) {
  return (
    <main className="auth">
      <div className="auth-form">
        <Mark />
        {children}
      </div>
      <aside className="auth-art" aria-hidden="true">
        <Orbits />
        <img src="/logo.webp" alt="" />
        <blockquote>{quote}</blockquote>
      </aside>
    </main>
  )
}
