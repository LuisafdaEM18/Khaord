import { useSyncExternalStore, type ReactNode } from "react"

export type StationId = "requisitos" | "investigacion" | "arquitectura" | "desarrollo" | "qa"

export type LogLine = { tone: "" | "a" | "g" | "m"; text: string }

export type Station = {
  id: StationId
  index: string
  name: string
  live: boolean
  ready: boolean
  summary: string
  badges: [string, string, string]
  planet: string
  log: LogLine[]
  chips: { id: string; label: string }[]
  icon: ReactNode
}

const icon = {
  width: 18,
  height: 18,
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

export const STATIONS: Station[] = [
  {
    id: "requisitos",
    index: "01",
    name: "Requisitos",
    live: true,
    ready: true,
    summary: "Lee tu idea, pregunta lo que falta y redacta qué debe hacer la app antes de escribir una sola línea.",
    badges: ["Preguntas guiadas", "Requisitos claros", "Aprobación"],
    planet: "/planets/01-requisitos.webp",
    chips: [
      { id: "REQ 01", label: "Crear torneo" },
      { id: "REQ 02", label: "Ranking automático" },
      { id: "PREG", label: "¿Cuenta o enlace?" },
    ],
    log: [
      { tone: "m", text: "14:02:07 idea recibida (112 caracteres)" },
      { tone: "a", text: "14:02:08 requisitos: leyendo la idea" },
      { tone: "", text: "14:02:11 detectado: torneos, parejas, ranking" },
      { tone: "g", text: "14:02:13 REQ 01 redactado" },
      { tone: "g", text: "14:02:15 REQ 02 redactado" },
      { tone: "a", text: "14:02:16 falta un dato: ¿cuentas o enlace?" },
      { tone: "m", text: "14:02:16 esperando tu respuesta" },
    ],
    icon: (
      <svg {...icon}>
        <rect x="7" y="5" width="18" height="23" rx="2.5" />
        <path d="M12 5V3.5h8V5M11 12h10M11 17h10M11 22h6" />
      </svg>
    ),
  },
  {
    id: "investigacion",
    index: "02",
    name: "Investigación",
    live: false,
    ready: true,
    summary: "Busca cómo resuelven lo mismo otras apps y trae ideas probadas para tu proyecto.",
    badges: ["Referencias", "Análisis", "Benchmark"],
    planet: "/planets/02-investigacion.webp",
    chips: [],
    log: [
      { tone: "m", text: "en espera" },
      { tone: "a", text: "se enciende cuando apruebas la lista" },
      { tone: "", text: "buscará cómo lo resuelven otras apps de torneos" },
    ],
    icon: (
      <svg {...icon}>
        <circle cx="14" cy="14" r="6.5" />
        <path d="M19 19l5.5 5.5" />
      </svg>
    ),
  },
  {
    id: "arquitectura",
    index: "03",
    name: "Arquitectura",
    live: false,
    ready: true,
    summary: "Diseña la estructura de tu app: pantallas, modelo de datos y piezas técnicas.",
    badges: ["Pantallas", "Modelo de datos", "Stack"],
    planet: "/planets/03-arquitectura.webp",
    chips: [],
    log: [
      { tone: "m", text: "informe de investigación recibido" },
      { tone: "a", text: "agrupando requisitos en pantallas" },
      { tone: "g", text: "plano listo: pantallas, datos y API" },
    ],
    icon: (
      <svg {...icon}>
        <path d="M16 5l11 5.5-11 5.5L5 10.5z" />
        <path d="M5 16l11 5.5L27 16M5 21.5l11 5.5 11-5.5" />
      </svg>
    ),
  },
  {
    id: "desarrollo",
    index: "04",
    name: "Desarrollo",
    live: false,
    ready: false,
    summary: "Escribe el código de cada pantalla siguiendo los requisitos y la arquitectura aprobados.",
    badges: ["Código", "Componentes", "API"],
    planet: "/planets/04-desarrollo.webp",
    chips: [],
    log: [
      { tone: "m", text: "en espera" },
      { tone: "a", text: "se enciende cuando apruebas la lista" },
      { tone: "", text: "escribirá el código de cada pantalla" },
    ],
    icon: (
      <svg {...icon}>
        <path d="M11 9l-7 7 7 7M21 9l7 7-7 7M16 11v10" />
      </svg>
    ),
  },
  {
    id: "qa",
    index: "05",
    name: "QA",
    live: false,
    ready: false,
    summary: "Prueba la app y revisa su seguridad antes de entregártela.",
    badges: ["Pruebas", "Seguridad", "Entrega"],
    planet: "/planets/05-qa-seguridad.webp",
    chips: [],
    log: [
      { tone: "m", text: "en espera" },
      { tone: "a", text: "se enciende cuando apruebas la lista" },
      { tone: "", text: "probará la app antes de entregarla" },
    ],
    icon: (
      <svg {...icon}>
        <path d="M16 4l10 4v7c0 6.5-4.3 11-10 13-5.7-2-10-6.5-10-13V8z" />
        <path d="M11.5 16.5l3.2 3.2 6-6.4" />
      </svg>
    ),
  },
]

export const IDEA = "quiero una app para organizar torneos de pádel con mis amigos, que lleve el ranking sola"

let current: StationId = "requisitos"
const listeners = new Set<() => void>()

export function getStation(): StationId {
  return current
}

export function setStation(id: StationId) {
  if (current === id) return
  current = id
  listeners.forEach((listener) => listener())
}

export function useStation(): StationId {
  return useSyncExternalStore(
    (onStoreChange) => {
      listeners.add(onStoreChange)
      return () => listeners.delete(onStoreChange)
    },
    getStation,
  )
}

export function stationById(id: StationId): Station {
  return STATIONS.find((station) => station.id === id) ?? STATIONS[0]
}
