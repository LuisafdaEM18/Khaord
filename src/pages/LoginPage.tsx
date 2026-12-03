import { LoginForm } from "../features/auth/LoginForm"

export function LoginPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="login" hidden={hidden}>
      <LoginForm />
    </div>
  )
}
