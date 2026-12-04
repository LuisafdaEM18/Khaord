export type ProjectState = "st-live" | "st-ok" | "st-draft"

export type ProjectCard = {
  state: ProjectState
  stateLabel: string
  title: string
  description: string
  requirements: string
  when: string
}

export const PROJECTS: ProjectCard[] = [
  {
    state: "st-live",
    stateLabel: "Esperando tu respuesta",
    title: "Torneos de pádel",
    description: "App para organizar torneos y rankings entre amigos.",
    requirements: "4 requisitos",
    when: "hace 2 min",
  },
  {
    state: "st-ok",
    stateLabel: "Aprobado",
    title: "Inventario cafetería",
    description: "Control de stock y pedidos a proveedores.",
    requirements: "12 requisitos",
    when: "ayer",
  },
  {
    state: "st-draft",
    stateLabel: "Borrador",
    title: "Blog de recetas",
    description: "Sin descripción todavía.",
    requirements: "0 requisitos",
    when: "hace 5 días",
  },
]
