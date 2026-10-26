import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Supprimer',
  cancelLabel = 'Annuler',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined

    const handleKey = (event) => event.key === 'Escape' && !loading && onCancel()

    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <div onClick={() => !loading && onCancel()} className="absolute inset-0 bg-ink/60" />

      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="confirm-title" className="font-display text-xl font-bold">
          {title}
        </h2>
        <p id="confirm-message" className="mt-2 text-sm text-sand-700">
          {message}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={loading}
            className="min-h-11 rounded-full border border-ink px-6 text-sm font-semibold transition hover:bg-sand-100 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-sale px-6 text-sm font-semibold text-white transition hover:bg-sale/90 disabled:opacity-60"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal