import type { ResearchReport as Report } from "./api"
import { downloadPdf, fileSlug } from "../../shared/export/pdf"
import { AgainNote } from "../../shared/ui/AgainNote"

function httpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : ""
  } catch {
    return ""
  }
}

export function ResearchReportView({
  projectName,
  report,
  onAgain,
  onApprove,
  confirmed,
  busy,
}: {
  projectName: string
  report: Report
  onAgain: (note: string) => void
  onApprove: () => void
  confirmed: boolean
  busy: boolean
}) {
  const content = report.content ?? {}
  const products = content.similar_products ?? []
  const technologies = content.technologies ?? []
  const risks = content.risks ?? []
  const sources = report.sources ?? []

  return (
    <section className="ws-report" aria-label="Informe de investigación">
      <div className="ws-draft-head">
        <h2>Informe de investigación{report.version > 1 ? ` v${report.version}` : ""}</h2>
        <span className="muted">{report.searched_web ? "Con búsqueda web" : "Sin búsqueda web"}</span>
      </div>
      {content.summary && <p className="ws-desc">{content.summary}</p>}
      {!report.searched_web && (
        <p className="ws-note">
          Este informe no tiene fuentes de la web. La clave de Tavily en el servidor es lo que enciende la búsqueda.
        </p>
      )}

      {products.length > 0 && (
        <div className="ws-block">
          <h3>Productos parecidos</h3>
          <ul className="ws-findings">
            {products.map((product) => {
              const href = httpUrl(product.url)
              return (
                <li key={`${product.name}-${product.url}`}>
                  <strong>{href ? <a href={href} target="_blank" rel="noreferrer">{product.name}</a> : product.name}</strong>
                  {product.description && <p className="muted ws-desc">{product.description}</p>}
                  {product.takeaway && <p className="ws-desc">Qué conviene tomar: {product.takeaway}</p>}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {technologies.length > 0 && (
        <div className="ws-block">
          <h3>Tecnologías</h3>
          <ul className="ws-findings">
            {technologies.map((item) => (
              <li key={`${item.category}-${item.name}`}>
                <strong>{item.name}</strong> <span className="mono muted">{item.category}</span>
                {item.reason && <p className="muted ws-desc">{item.reason}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {risks.length > 0 && (
        <div className="ws-block">
          <h3>Riesgos</h3>
          <ul className="ws-findings">
            {risks.map((risk) => (
              <li key={risk.title}>
                <strong>{risk.title}</strong>
                {risk.description && <p className="muted ws-desc">{risk.description}</p>}
                {risk.mitigation && <p className="ws-desc">Cómo bajarlo: {risk.mitigation}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {sources.length > 0 && (
        <div className="ws-block">
          <h3>Fuentes</h3>
          <ul className="ws-findings">
            {sources.map((source) => {
              const href = httpUrl(source.url)
              return (
                <li key={source.url}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer">
                      {source.title || href}
                    </a>
                  ) : (
                    source.title
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="ws-actions">
        {confirmed ? (
          <span className="ok-tag">Investigación confirmada</span>
        ) : (
          <button className="btn btn--ok btn--small" type="button" onClick={onApprove} disabled={busy}>
            Aprobar investigación
          </button>
        )}
        <AgainNote id="research-note" busy={busy} label="Investigar de nuevo" onSubmit={onAgain} />
        <button
          className="btn btn--line btn--small"
          type="button"
          onClick={() =>
            downloadPdf(`khaord-investigacion-${fileSlug(projectName)}.pdf`, `${projectName} · Investigación`, [
              { heading: "Resumen", lines: content.summary ? [content.summary] : [] },
              {
                heading: "Productos parecidos",
                lines: products.flatMap((product) => [product.name, product.description, product.takeaway, product.url, ""]),
              },
              {
                heading: "Tecnologías",
                lines: technologies.map((item) => `${item.name} (${item.category}): ${item.reason}`),
              },
              {
                heading: "Riesgos",
                lines: risks.flatMap((risk) => [risk.title, risk.description, risk.mitigation, ""]),
              },
              { heading: "Fuentes", lines: sources.map((source) => source.title || source.url) },
            ])
          }
        >
          Descargar PDF
        </button>
      </div>
    </section>
  )
}
