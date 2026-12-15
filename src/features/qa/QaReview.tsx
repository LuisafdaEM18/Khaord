import type { QaReview as Review } from "./api"
import { downloadPdf, fileSlug } from "../../shared/export/pdf"

const STATUS: Record<string, string> = { cumple: "Cumple", parcial: "Parcial", "no cumple": "No cumple" }
const SEVERITY: Record<string, string> = { alta: "Alta", media: "Media", baja: "Baja" }

export function QaReviewView({
  projectName,
  review,
  stale,
  busy,
  exporting,
  onReview,
  onCorrect,
  onExport,
}: {
  projectName: string
  review: Review | null
  stale: boolean
  busy: boolean
  exporting: boolean
  onReview: () => void
  onCorrect?: () => void
  onExport: () => void
}) {
  const content = review?.content ?? {}
  const checks = content.checks ?? []
  const findings = content.findings ?? []
  const approved = content.verdict === "aprobar"

  return (
    <section className="ws-report" aria-label="QA y seguridad">
      <div className="ws-draft-head">
        <h2>QA y seguridad{review && review.version > 1 ? ` v${review.version}` : ""}</h2>
        <span className="muted">Gemini Flash</span>
      </div>
      {!review && (
        <p className="ws-desc">
          El agente lee el código aprobado y lo compara con los requisitos. Busca lo que no se cumple y los fallos de
          seguridad. Es una sola revisión, así que tarda cerca de un minuto.
        </p>
      )}
      {content.summary && <p className="ws-desc">{content.summary}</p>}
      {review && stale && (
        <p className="ws-note">Esta revisión es de la versión anterior. El código ya cambió, así que hay que revisarlo de nuevo.</p>
      )}
      {review && !stale && (
        <p className={approved ? "ws-next" : "ws-note"}>
          {approved ? "Se puede entregar." : "Hay que devolverla a desarrollo."}
        </p>
      )}
      {checks.length > 0 && (
        <div className="ws-block">
          <h3>Requisitos</h3>
          <ul className="ws-pieces">
            {checks.map((check) => (
              <li key={`${check.requirement}-${check.note}`}>
                <div className="ws-piece-name">
                  <strong>{check.requirement}</strong>
                  <span className="mono muted">{STATUS[check.status] ?? check.status}</span>
                </div>
                {check.note && <p>{check.note}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {findings.length > 0 && (
        <div className="ws-block">
          <h3>Hallazgos</h3>
          <ul className="ws-pieces">
            {findings.map((finding) => (
              <li key={`${finding.where}-${finding.title}`}>
                <div className="ws-piece-name">
                  <strong>{finding.title}</strong>
                  <span className="mono muted">{SEVERITY[finding.severity] ?? finding.severity}</span>
                </div>
                <p className="mono">{finding.where}</p>
                {finding.detail && <p>{finding.detail}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="ws-actions">
        {onCorrect && (
          <button className="btn btn--primary btn--small" type="button" onClick={onCorrect} disabled={busy}>
            Corregir el código
          </button>
        )}
        <button className={`btn btn--small ${onCorrect ? "btn--line" : "btn--primary"}`} type="button" onClick={onReview} disabled={busy}>
          {busy ? "Revisando el código…" : review && !stale ? "Revisar de nuevo" : "Revisar el código"}
        </button>
        <button className="btn btn--line btn--small" type="button" onClick={onExport} disabled={exporting}>
          {exporting ? "Descargando…" : "Descargar el código"}
        </button>
        {review && (
          <button
            className="btn btn--line btn--small"
            type="button"
            onClick={() =>
              downloadPdf(`khaord-qa-${fileSlug(projectName)}.pdf`, `${projectName} · QA y seguridad`, [
                { heading: "Resumen", lines: content.summary ? [content.summary] : [] },
                { heading: "Veredicto", lines: [approved ? "Se puede entregar." : "Hay que devolverla a desarrollo."] },
                {
                  heading: "Requisitos",
                  lines: checks.map((check) => `${check.requirement}: ${STATUS[check.status] ?? check.status}. ${check.note}`),
                },
                {
                  heading: "Hallazgos",
                  lines: findings.map(
                    (finding) => `${SEVERITY[finding.severity] ?? finding.severity} · ${finding.title} (${finding.where}). ${finding.detail}`,
                  ),
                },
              ])
            }
          >
            Descargar PDF
          </button>
        )}
      </div>
    </section>
  )
}
