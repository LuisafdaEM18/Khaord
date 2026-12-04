import { PROJECTS } from "./projects"

export function ProjectGrid() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mis proyectos</h1>
          <p className="muted">Retoma cualquier proyecto donde lo dejaste.</p>
        </div>
        <a className="btn btn--primary" href="#nuevo-proyecto">
          Nuevo proyecto <span className="arr" aria-hidden="true">→</span>
        </a>
      </div>
      <div className="proj-grid">
        {PROJECTS.map((project) => (
          <a key={project.title} className="pcard" href="#proyecto">
            <span className={`state ${project.state}`}>{project.stateLabel}</span>
            <h2>{project.title}</h2>
            <p>{project.description}</p>
            <span className="foot">
              <span>{project.requirements}</span>
              <span className="mono">{project.when}</span>
            </span>
          </a>
        ))}
        <a className="pcard new" href="#nuevo-proyecto">
          <span className="plus" aria-hidden="true">
            +
          </span>
          <span>Empezar otro proyecto</span>
        </a>
      </div>
    </>
  )
}
