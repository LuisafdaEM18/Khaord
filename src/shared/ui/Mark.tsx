export function Mark({ href = "#inicio" }: { href?: string }) {
  const inside = href !== "#inicio"
  return (
    <a className="mark" href={href} aria-label={inside ? "KHAORD, mis proyectos" : "KHAORD, inicio"}>
      <img src="/new_logo.webp" alt="" width={44} height={44} style={{ mixBlendMode: "screen" }} />
      KHAORD
    </a>
  )
}
