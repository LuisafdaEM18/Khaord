import { useEffect, useId, useRef, useState, type FormEvent } from "react"

/** Asks what to change before an agent runs again, so the next version is not a copy. */
export function AgainNote({
  id,
  busy,
  label,
  onSubmit,
}: {
  id: string
  busy: boolean
  label: string
  onSubmit: (note: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState("")
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  function submit(event: FormEvent) {
    event.preventDefault()
    const text = note.trim()
    if (!text) return
    onSubmit(text)
    setNote("")
    setOpen(false)
  }

  return (
    <>
      <button
        ref={opener}
        className="btn btn--line btn--small"
        type="button"
        onClick={() => setOpen(true)}
        disabled={busy}
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        className="ws-again"
        aria-labelledby={titleId}
        onCancel={(event) => busy && event.preventDefault()}
        onClose={() => {
          setOpen(false)
          setNote("")
          opener.current?.focus()
        }}
        onClick={(event) => event.target === event.currentTarget && !busy && dialog.current?.close()}
      >
        <form onSubmit={submit}>
          <h2 id={titleId}>¿Qué agregar o qué faltó?</h2>
          <label htmlFor={id}>El agente arma la siguiente versión con lo que escribas.</label>
          <textarea
            id={id}
            className="input ws-answer"
            rows={4}
            required
            autoFocus
            value={note}
            disabled={busy}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="ws-again-actions">
            <button className="btn btn--line btn--small" type="button" onClick={() => dialog.current?.close()} disabled={busy}>
              Cancelar
            </button>
            <button className="btn btn--primary btn--small" type="submit" disabled={busy || !note.trim()}>
              {label}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
