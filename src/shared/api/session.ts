import { useSyncExternalStore } from "react"

/** The signed-in user, kept in the browser so a reload does not log out. */
export type Session = { token: string; email: string; name: string }

const KEY = "khaord.session"
const CHANGED = "khaord:session"

function read(): Session | null {
  const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Session
    return value.token ? value : null
  } catch {
    return null
  }
}

let current = read()

/** `remember: false` keeps the session only until the browser tab closes. */
export function saveSession(session: Session, remember = true) {
  clearStorage()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session))
  current = session
  window.dispatchEvent(new Event(CHANGED))
}

/** Change part of the session (e.g. the name) and keep it where it already lives. */
export function updateSession(changes: Partial<Omit<Session, "token">>) {
  if (!current) return
  const next = { ...current, ...changes }
  const storage = localStorage.getItem(KEY) ? localStorage : sessionStorage
  storage.setItem(KEY, JSON.stringify(next))
  current = next
  window.dispatchEvent(new Event(CHANGED))
}

export function clearSession() {
  clearStorage()
  current = null
  window.dispatchEvent(new Event(CHANGED))
}

function clearStorage() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}

export function getSession(): Session | null {
  return current
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGED, callback)
  return () => window.removeEventListener(CHANGED, callback)
}

export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSession)
}
