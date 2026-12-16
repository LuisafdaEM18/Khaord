import { homeHtml } from "./preview"
import type { CodeBuild } from "./api"

/** A small picture of the generated home page. The click opens the full view. */
export function BuildPreview({ projectId, name, build }: { projectId: string; name: string; build: CodeBuild }) {
  const html = homeHtml(name, build.plan.summary ?? "", build.files)
  return (
    <a className="ws-preview" href={`#vista/${projectId}`}>
      <span className="ws-preview-frame">
        <iframe title="" aria-hidden="true" tabIndex={-1} sandbox="" srcDoc={html} />
      </span>
      <span className="ws-preview-open">Abrir la vista</span>
    </a>
  )
}
