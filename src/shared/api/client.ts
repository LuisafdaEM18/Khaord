import { clearSession, getSession } from "./session"

/** In development Vite proxies /api to khaord-server (see vite.config.ts). */
const BASE = import.meta.env.VITE_API_URL ?? "/api"

export class ApiError extends Error {
  readonly status: number
  /** The server's own message (English), for code that needs to tell errors apart. */
  readonly detail: string

  constructor(status: number, message: string, detail = "") {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.detail = detail
  }
}

const MESSAGES: Record<number, string> = {
  0: "No pudimos conectar con el servidor. Revisa que esté encendido e inténtalo de nuevo.",
  401: "Tu sesión terminó. Vuelve a iniciar sesión.",
  404: "No encontramos lo que buscabas. Puede que ya no exista.",
  409: "Esto ya cambió mientras tanto. Recarga la página para ver el estado actual.",
  422: "Revisa los datos: hay algo incompleto o con un formato que no esperábamos.",
  503: "El agente no está disponible ahora. Revisa la conexión o la clave del modelo en el servidor e inténtalo de nuevo.",
}

type Options = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown; auth?: boolean }

/** JSON request to khaord-server. Adds the session token and turns failures into ApiError. */
export async function api<T>(path: string, { method = "GET", body, auth = true }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  const token = auth ? getSession()?.token : undefined
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, MESSAGES[0])
  }

  if (!response.ok) {
    const detail = await readDetail(response)
    if (response.status === 401 && token) clearSession()
    const status = response.status >= 500 && response.status !== 503 ? 0 : response.status
    throw new ApiError(response.status, MESSAGES[status] ?? MESSAGES[0], detail)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

async function readDetail(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: unknown }
    if (typeof data.detail === "string") return data.detail
    if (Array.isArray(data.detail)) return data.detail.map((d) => (d as { msg?: string }).msg ?? "").join("; ")
  } catch {
    /* not JSON */
  }
  return ""
}
