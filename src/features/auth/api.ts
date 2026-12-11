import { api, ApiError } from "../../shared/api/client"
import { saveSession } from "../../shared/api/session"

type TokenResponse = { access_token: string; token_type: string }
type UserResponse = { id: string; email: string; full_name: string | null }

/** Log in and keep the session. `name` is shown in the app; the server does not return it on login. */
export async function logIn(email: string, password: string, remember = true, name?: string) {
  const clean = email.trim().toLowerCase()
  try {
    const { access_token } = await api<TokenResponse>("/auth/login", {
      method: "POST",
      body: { email: clean, password },
      auth: false,
    })
    saveSession({ token: access_token, email: clean, name: name?.trim() || clean.split("@")[0] }, remember)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      throw new ApiError(401, "El correo o la contraseña no coinciden.", error.detail)
    }
    throw error
  }
}

/** Create the account, then log in with it. */
export async function signUp(name: string, email: string, password: string) {
  try {
    const user = await api<UserResponse>("/auth/register", {
      method: "POST",
      body: { full_name: name.trim(), email: email.trim(), password },
      auth: false,
    })
    await logIn(user.email, password, true, user.full_name ?? name)
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      throw new ApiError(409, "Ya existe una cuenta con ese correo. Inicia sesión.", error.detail)
    }
    if (error instanceof ApiError && error.status === 422 && /email/i.test(error.detail)) {
      throw new ApiError(422, "Ese correo no es válido. Revisa que esté bien escrito.", error.detail)
    }
    throw error
  }
}
