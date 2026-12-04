import { RegistroForm } from "../features/auth/RegistroForm"

export function RegistroPage({ hidden }: { hidden: boolean }) {
  return (
    <div className="view" data-view="registro" hidden={hidden}>
      <RegistroForm />
    </div>
  )
}
