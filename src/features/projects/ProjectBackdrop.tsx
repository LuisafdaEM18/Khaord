/** Fixed page ground for the signed-in flow: dark base, two green glows, then the grid. */
export function ProjectBackdrop() {
  return (
    <div className="shell-bg" aria-hidden="true">
      <span className="shell-orb shell-orb--tr" />
      <span className="shell-orb shell-orb--bl" />
      <span className="shell-grid" />
    </div>
  )
}
