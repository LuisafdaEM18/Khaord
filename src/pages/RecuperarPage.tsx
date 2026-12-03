import { RecuperarForm } from "../features/auth/RecuperarForm"

export function RecuperarPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="recuperar" hidden={hidden}>
      <RecuperarForm />
    </div>
  )
}
