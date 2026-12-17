import type { IllustrationId } from "./AgentIllustration"

/** `available` works today; `planned` arrives after the MVP (see khaord-server README). */
export type AgentStatus = "available" | "planned"

export type AgentDetail = {
  /** Longer explanation shown at the top of the detail panel. */
  what: string
  receives: string[]
  delivers: string[]
  steps: string[]
  /** One worked example with the pádel-tournament idea used across the site. */
  example: { input: string; output: string[] }
}

export type Agent = {
  id: string
  /** Used in the address of the detail panel: `#inicio/<slug>`. */
  slug: string
  art: IllustrationId
  name: string
  role: string
  status: AgentStatus
  /** One line for the card. */
  description: string
  /** Shown under side cards. */
  meta: string[]
  /** Shown as sample output on the card in front. */
  log: string[]
  model: string
  detail: AgentDetail
}

export const STATUS_LABEL: Record<AgentStatus, string> = { available: "Disponible", planned: "Después del MVP" }

const IDEA = "Quiero una app para organizar torneos de pádel con mi club, con canchas y ranking."

/** In pipeline order: each agent hands its result to the next one. */
export const AGENTS: Agent[] = [
  {
    id: "AGT-01",
    slug: "requisitos",
    art: "requisitos",
    name: "Requisitos",
    role: "Requirements Agent",
    status: "available",
    description: "Lee tu idea, pregunta lo que falta y redacta qué debe hacer la app.",
    meta: ["Alcance e historias de usuario"],
    log: ["> Leyendo la idea...", "> 3 preguntas para ti", "• Requisitos listos para aprobar"],
    model: "Ollama / Llama-3",
    detail: {
      what:
        "Convierte tu idea, escrita como la dirías en voz alta, en una lista de requisitos clara. Si falta información, te pregunta antes de seguir, y no avanza hasta que apruebas, editas o rechazas el resultado.",
      receives: ["Tu idea en lenguaje natural", "Tus respuestas a sus preguntas"],
      delivers: [
        "Requisitos funcionales numerados",
        "Historias de usuario con criterios de aceptación",
        "Alcance: qué entra y qué queda fuera",
      ],
      steps: [
        "Lee tu idea y detecta qué falta",
        "Te hace preguntas concretas",
        "Redacta los requisitos",
        "Espera tu aprobación o tus cambios",
      ],
      example: {
        input: IDEA,
        output: [
          "RF-01 Registrar jugadores y parejas",
          "RF-02 Crear torneos con fechas y canchas",
          "RF-03 Publicar resultados y ranking",
          "Pregunta: ¿la inscripción se paga dentro de la app?",
        ],
      },
    },
  },
  {
    id: "AGT-02",
    slug: "investigacion",
    art: "investigacion",
    name: "Investigación",
    role: "Research Agent",
    status: "available",
    description: "Busca cómo resuelven lo mismo otras apps y qué conviene reutilizar.",
    meta: ["Referencias y dependencias"],
    log: ["> Revisando apps de torneos...", "> Comparando sistemas de ranking...", "• Hallazgos resumidos"],
    model: "Ollama / Llama-3",
    detail: {
      what:
        "Revisa cómo resuelven lo mismo otras aplicaciones y qué librerías o servicios conviene usar, para que tu app no empiece de cero ni repita errores conocidos.",
      receives: ["Requisitos aprobados"],
      delivers: ["Referencias de apps parecidas", "Librerías y servicios recomendados", "Reglas de negocio a tener en cuenta"],
      steps: [
        "Busca productos parecidos",
        "Compara cómo resuelven cada requisito",
        "Propone dependencias",
        "Resume lo que encontró",
      ],
      example: {
        input: "Requisitos aprobados del torneo de pádel",
        output: [
          "3 apps de torneos revisadas",
          "Ranking: ELO adaptado a parejas",
          "Pagos en línea: fuera del MVP",
        ],
      },
    },
  },
  {
    id: "AGT-03",
    slug: "arquitectura",
    art: "arquitectura",
    name: "Arquitectura",
    role: "Architecture Agent",
    status: "available",
    description: "Elige las pantallas, el modelo de datos y las piezas técnicas.",
    meta: ["Pantallas, datos y API"],
    log: ["> Modelando tablas...", "> Definiendo endpoints REST...", "• Esquema propuesto"],
    model: "Groq / Qwen",
    detail: {
      what:
        "Decide la estructura técnica de tu app: qué pantallas tiene, cómo se guardan los datos y cómo se comunican el frontend y el backend.",
      receives: ["Requisitos aprobados", "Hallazgos de Investigación"],
      delivers: ["Mapa de pantallas", "Modelo de datos: tablas y relaciones", "Contrato de la API"],
      steps: ["Agrupa los requisitos en pantallas", "Diseña las tablas", "Define los endpoints", "Revisa que todo requisito tenga dónde vivir"],
      example: {
        input: "Requisitos + hallazgos del torneo de pádel",
        output: ["6 pantallas, de inscripción a ranking", "Tablas: jugadores, parejas, torneos, partidos…", "Endpoints REST para torneos y resultados"],
      },
    },
  },
  {
    id: "AGT-04",
    slug: "desarrollo",
    art: "desarrollo",
    name: "Desarrollo",
    role: "Development Agent",
    status: "available",
    description: "Escribe el código de cada pantalla a partir de la arquitectura aprobada.",
    meta: ["Pantallas y código"],
    log: ["> Leyendo la arquitectura...", "> Escribiendo las pantallas...", "• Código listo para abrir"],
    model: "Gemini / Flash Lite",
    detail: {
      what:
        "Escribe el código de las pantallas siguiendo la arquitectura aprobada. Puedes abrir la vista, descargar el código y, si QA lo devuelve, corregir solo lo que falta.",
      receives: ["Arquitectura aprobada", "Tus preferencias de desarrollo"],
      delivers: ["Código de las pantallas", "Una vista para abrir y un zip para descargar"],
      steps: ["Lee la arquitectura y tus preferencias", "Escribe cada archivo", "Deja la vista lista", "Espera tu aprobación o los hallazgos de QA"],
      example: {
        input: "Arquitectura del torneo de pádel",
        output: ["Pantalla de inscripción de parejas", "Estilos y navegación entre pantallas", "Vista lista para abrir"],
      },
    },
  },
  {
    id: "AGT-05",
    slug: "qa",
    art: "qa",
    name: "QA & Seguridad",
    role: "QA & Security Agent",
    status: "available",
    description: "Prueba la app y revisa su seguridad antes de entregártela.",
    meta: ["Pruebas y auditoría"],
    log: ["> Leyendo el código...", "> Comparando requisitos...", "• Informe listo"],
    model: "Gemini / Flash",
    detail: {
      what:
        "Prueba la aplicación antes de entregártela: comprueba que cada requisito se cumpla y busca fallos y problemas de seguridad. Lo que falla vuelve a Desarrollo.",
      receives: ["Código de Desarrollo", "Requisitos, para comprobar que se cumplen"],
      delivers: ["Pruebas automáticas", "Informe de errores y vulnerabilidades", "App lista para entregar"],
      steps: ["Escribe pruebas por requisito", "Ejecuta las pruebas", "Audita la seguridad", "Devuelve los fallos o aprueba la entrega"],
      example: {
        input: "Código del torneo de pádel",
        output: ["Una prueba por requisito", "2 fallos devueltos a Desarrollo", "Sin vulnerabilidades críticas"],
      },
    },
  },
]

export function agentBySlug(slug: string) {
  return AGENTS.find((a) => a.slug === slug)
}
