import type { ArchitectureDocument as Document, ArchitectureEntity, ArchitectureRelation } from "./api"
import { downloadPdf, fileSlug } from "../../shared/export/pdf"
import { AgainNote } from "../../shared/ui/AgainNote"

function relationsOf(entity: ArchitectureEntity): ArchitectureRelation[] {
  const raw = entity.relations as ArchitectureRelation[] | string | undefined
  if (Array.isArray(raw)) return raw.filter((link) => link.to?.trim() || link.label?.trim())
  if (typeof raw === "string" && raw.trim()) return [{ to: "", label: raw.trim() }]
  return []
}

const KIND: Record<string, string> = { relacional: "Relacional", "no relacional": "No relacional" }

export function ArchitecturePlanView({
  projectName,
  document,
  stale,
  onAgain,
  onApprove,
  onDesign,
  confirmed,
  busy,
}: {
  projectName: string
  document: Document | null
  stale: boolean
  onAgain: (note: string) => void
  onApprove: () => void
  onDesign: () => void
  confirmed: boolean
  busy: boolean
}) {
  if (!document) {
    return (
      <section className="ws-report" aria-label="Arquitectura">
        <div className="ws-draft-head">
          <h2>Arquitectura</h2>
        </div>
        <p className="ws-desc">
          El plano sale de los requisitos aprobados y del informe de investigación. Incluye pantallas, datos y la API
          que después se va a programar.
        </p>
        <div className="ws-actions">
          <button className="btn btn--ok btn--small" type="button" onClick={onDesign} disabled={busy}>
            Diseñar arquitectura
          </button>
        </div>
      </section>
    )
  }

  const content = document.content ?? {}
  const stack = content.stack ?? []
  const screens = content.screens ?? []
  const entities = content.entities ?? []
  const database = content.database
  const links = entities.flatMap((entity) =>
    relationsOf(entity)
      .filter((link) => link.to)
      .map((link) => ({ from: entity.name, ...link })),
  )
  const endpoints = content.endpoints ?? []
  const decisions = content.decisions ?? []

  return (
    <section className="ws-report" aria-label="Arquitectura">
      <div className="ws-draft-head">
        <h2>Arquitectura{document.version > 1 ? ` v${document.version}` : ""}</h2>
        <span className="muted">Groq</span>
      </div>
      {content.summary && <p className="ws-desc">{content.summary}</p>}
      {stale && (
        <p className="ws-note">
          El informe de investigación cambió después de este plano. Diseña de nuevo para que la arquitectura use el
          informe actual.
        </p>
      )}

      {stack.length > 0 && (
        <div className="ws-block">
          <h3>Stack</h3>
          <ul className="ws-pieces">
            {stack.map((piece) => (
              <li key={`${piece.role}-${piece.name}`}>
                <div className="ws-piece-name">
                  <strong>{piece.name}</strong>
                  <span className="mono muted">{piece.role}</span>
                </div>
                {piece.reason && <p>{piece.reason}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {screens.length > 0 && (
        <div className="ws-block">
          <h3>Pantallas</h3>
          <ul className="ws-pieces">
            {screens.map((screen) => (
              <li key={screen.name}>
                <strong>{screen.name}</strong>
                {screen.purpose && <p>{screen.purpose}</p>}
                {screen.covers?.length > 0 && <p className="mono ws-covers">{screen.covers.join(" · ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(database || entities.length > 0) && (
        <div className="ws-block">
          <h3>Base de datos</h3>
          {database && (
            <p className="ws-db">
              <span className="ws-db-kind">{KIND[database.kind] ?? database.kind}</span>
              {database.engine && <span className="ws-db-engine">{database.engine}</span>}
            </p>
          )}
          {database?.reason && <p className="ws-db-reason">{database.reason}</p>}
          {entities.length > 0 && (
            <div className="ws-schema" aria-label="Tablas de la base de datos">
              {entities.map((entity) => {
                const notes = entity.fields?.some((field) => field.notes?.trim())
                const aside = relationsOf(entity).filter((link) => !link.to)
                return (
                  <article key={entity.name} className="ws-schema-card">
                    <header>{entity.name}</header>
                    {entity.purpose && <p className="ws-schema-purpose">{entity.purpose}</p>}
                    {entity.fields?.length > 0 && (
                      <div className="ws-table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th scope="col">Campo</th>
                              <th scope="col">Tipo</th>
                              {notes && <th scope="col">Notas</th>}
                            </tr>
                          </thead>
                          <tbody>
                            {entity.fields.map((field) => (
                              <tr key={field.name}>
                                <td>{field.name}</td>
                                <td className="mono">{field.type}</td>
                                {notes && <td>{field.notes}</td>}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {aside.map((link) => (
                      <p key={link.label} className="ws-schema-aside">
                        {link.label}
                      </p>
                    ))}
                  </article>
                )
              })}
            </div>
          )}
          {links.length > 0 && (
            <div className="ws-rel">
              <h4>Relaciones</h4>
              <ul className="ws-links" aria-label="Relaciones entre tablas">
                {links.map((link) => (
                  <li key={`${link.from}-${link.to}-${link.label}`}>
                    <span className="ws-link-end">{link.from}</span>
                    <span className="ws-link-label">{link.label || "se relaciona con"}</span>
                    <span className="ws-link-end">{link.to}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {endpoints.length > 0 && (
        <div className="ws-block">
          <h3>API</h3>
          <div className="ws-table-wrap">
            <table className="ws-api">
              <thead>
                <tr>
                  <th scope="col">Método</th>
                  <th scope="col">Ruta</th>
                  <th scope="col">Acceso</th>
                  <th scope="col">Para qué</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint) => (
                  <tr key={`${endpoint.method}-${endpoint.path}`}>
                    <td className="mono">{endpoint.method}</td>
                    <td className="mono">{endpoint.path}</td>
                    <td>{endpoint.auth ? "Con sesión" : "Pública"}</td>
                    <td>{endpoint.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {decisions.length > 0 && (
        <div className="ws-block">
          <h3>Decisiones</h3>
          <ul className="ws-pieces">
            {decisions.map((decision) => (
              <li key={decision.title}>
                <strong>{decision.title}</strong>
                {decision.choice && <p>{decision.choice}</p>}
                {decision.reason && <p className="ws-why">{decision.reason}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="ws-actions">
        {confirmed ? (
          <span className="ok-tag">Arquitectura confirmada</span>
        ) : (
          <button className="btn btn--ok btn--small" type="button" onClick={onApprove} disabled={busy}>
            Aprobar arquitectura
          </button>
        )}
        <AgainNote id="architecture-note" busy={busy} label="Diseñar de nuevo" onSubmit={onAgain} />
        <button
          className="btn btn--line btn--small"
          type="button"
          onClick={() =>
            downloadPdf(`khaord-arquitectura-${fileSlug(projectName)}.pdf`, `${projectName} · Arquitectura`, [
              { heading: "Resumen", lines: content.summary ? [content.summary] : [] },
              {
                heading: "Stack",
                lines: stack.map((piece) => `${piece.name} · ${piece.role}. ${piece.reason}`),
              },
              {
                heading: "Pantallas",
                lines: screens.map((screen) => `${screen.name}: ${screen.purpose}`),
              },
              {
                heading: "Base de datos",
                lines: [
                  database ? `${database.kind} ${database.engine}. ${database.reason}` : "",
                  ...entities.map((entity) => {
                    const fields = entity.fields?.map((field) => `${field.name} ${field.type}`).join(", ")
                    return `${entity.name}: ${entity.purpose}${fields ? ` (${fields})` : ""}`
                  }),
                ].filter(Boolean),
              },
              {
                heading: "API",
                lines: endpoints.map((endpoint) => `${endpoint.method} ${endpoint.path} — ${endpoint.purpose}`),
              },
              {
                heading: "Decisiones",
                lines: decisions.map((decision) => `${decision.title}: ${decision.choice} ${decision.reason}`),
              },
            ])
          }
        >
          Descargar PDF
        </button>
      </div>
    </section>
  )
}
