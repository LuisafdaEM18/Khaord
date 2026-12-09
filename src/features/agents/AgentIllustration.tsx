import type { ReactElement } from "react"

/** Wide line drawings for the agent cards: what goes in on the left, what the agent makes on the right. viewBox 160 × 80. */

export type IllustrationId = "requisitos" | "arquitectura" | "investigacion" | "desarrollo" | "qa"

const DRAWINGS: Record<IllustrationId, ReactElement> = {
  // A loose brief becomes a tree of user stories.
  requisitos: (
    <>
      <path d="M22 10h24l8 8v46H22z" />
      <path d="M46 10v8h8" />
      <path d="M28 26l2 2 4-4M37 26h11M28 36l2 2 4-4M37 36h11M28 46l2 2 4-4M37 46h11M28 56h20" />
      <rect x="62" y="34" width="8" height="8" rx="1" />
      <path d="M54 38h8M70 38h8" />
      <rect x="84" y="14" width="40" height="10" rx="1.5" />
      <rect x="84" y="33" width="40" height="10" rx="1.5" />
      <path d="M78 19v38M78 19h6M78 38h6M78 57h6" />
      <rect x="84" y="52" width="18" height="10" rx="1.5" />
      <rect x="108" y="52" width="18" height="10" rx="1.5" />
      <path d="M102 57h6" />
    </>
  ),
  // Loose pieces snap into one structure.
  arquitectura: (
    <>
      <path d="M80 12l10 5.5-10 5.5-10-5.5zM70 17.5V29l10 5.5M90 17.5V29l-10 5.5M80 23v11.5" />
      <path d="M66 32l10 5.5-10 5.5-10-5.5zM56 37.5V49l10 5.5 10-5.5V37.5M66 43v11.5" />
      <path d="M94 32l10 5.5-10 5.5-10-5.5zM84 37.5V49l10 5.5 10-5.5V37.5M94 43v11.5" />
      <path d="M80 52l10 5.5-10 5.5-10-5.5zM70 57.5V69l10 5.5 10-5.5V57.5M80 63v11.5" />
      <rect x="16" y="22" width="9" height="9" rx="1.5" />
      <rect x="16" y="50" width="9" height="9" rx="1.5" />
      <rect x="135" y="18" width="9" height="9" rx="1.5" />
      <rect x="135" y="46" width="9" height="9" rx="1.5" />
      <path d="M25 26.5h28M25 54.5h28M107 22.5h28M107 50.5h28" strokeDasharray="2 3" />
    </>
  ),
  // Sources flow into a model; findings branch out.
  investigacion: (
    <>
      <ellipse cx="18" cy="26" rx="9" ry="3.5" />
      <path d="M9 26v20c0 2 4 3.5 9 3.5s9-1.5 9-3.5V26M9 36c0 2 4 3.5 9 3.5s9-1.5 9-3.5" />
      <path d="M34 14h14M34 20h10M34 28h14M34 56h14M34 62h10" />
      <path d="M50 40h10M57 37l3 3-3 3" />
      <path d="M80 18l19 11v22L80 62 61 51V29z" />
      <path d="M80 28l10 6v12l-10 6-10-6V34z" />
      <path d="M80 18v10M99 29l-9 5M99 51l-9-5M80 62V52M61 51l9-5M61 29l9 5" />
      <circle cx="80" cy="40" r="2.4" />
      <path d="M104 40h8M109 37l3 3-3 3" strokeDasharray="1.5 2.5" />
      <circle cx="132" cy="16" r="3.5" />
      <circle cx="146" cy="28" r="3.5" />
      <circle cx="122" cy="32" r="3.5" />
      <path d="M125 30l4-11M135 18l8 8M125 32h17" />
      <path d="M120 50h26M120 56h18M120 62h22" />
      <rect x="140" y="58" width="6" height="6" rx="1" strokeDasharray="1.5 1.5" />
    </>
  ),
  // Branching logic compiles into code, then into running modules.
  desarrollo: (
    <>
      <circle cx="12" cy="40" r="3" />
      <path d="M15 40h14M22 40l7-12h8M22 40l7 12h8M37 28h3M37 52h3" />
      <circle cx="43" cy="28" r="3" />
      <circle cx="43" cy="52" r="3" />
      <path d="M44 40h10M51 37l3 3-3 3" />
      <rect x="58" y="18" width="46" height="40" rx="3" />
      <path d="M58 26h46M63 22h.01M67 22h.01M71 22h.01" />
      <path d="M74 36l-6 6 6 6M88 36l6 6-6 6M83 34l-4 16" />
      <path d="M104 38h10" />
      <rect x="118" y="12" width="30" height="9" rx="1.5" />
      <rect x="118" y="28" width="30" height="9" rx="1.5" />
      <rect x="126" y="46" width="22" height="9" rx="1.5" />
      <path d="M114 16.5V50.5M114 16.5h4M114 32.5h4M114 50.5h12M137 55v10M134 62l3 3 3-3" />
    </>
  ),
  // Tests on both sides of a shield.
  qa: (
    <>
      <path d="M10 22l2 2 3-3M19 22h18M10 34l2 2 3-3M19 34h14M10 46l2 2 3-3M19 46h18M10 58h24" />
      <path d="M40 34h12M49 31l3 3-3 3" strokeDasharray="1.5 2" />
      <path d="M80 10l20 7v16c0 15-9 25-20 30-11-5-20-15-20-30V17z" />
      <path d="M80 10v53" />
      <path d="M80 18l13 4.5v10.5c0 10-6 17-13 20" />
      <rect x="112" y="10" width="36" height="24" rx="2.5" />
      <path d="M112 17h36M118 23l3 3-3 3M124 29h8" />
      <path d="M112 44h6M122 44h22M112 52h6M122 52h16M112 60h6M122 60h20" />
    </>
  ),
}

export function AgentIllustration({ id }: { id: IllustrationId }) {
  return (
    <svg
      viewBox="0 0 160 80"
      className="deck-art"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {DRAWINGS[id]}
    </svg>
  )
}
