import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors'

function StockEditor({ value, onSave, label }) {
  const [draft, setDraft] = useState(String(value))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // La valeur affichée suit la valeur enregistrée (après rechargement)
  useEffect(() => {
    setDraft(String(value))
  }, [value])

  const changed = draft !== String(value)

  async function handleSubmit(event) {
    event.preventDefault()
    const number = Number(draft)

    if (draft === '' || !Number.isInteger(number) || number < 0 || number > 100000) {
      setError('Entier de 0 à 100 000.')
      return
    }

    setSaving(true)
    setError('')

    try {
      await onSave(number)
    } catch (err) {
      setError(getFieldErrors(err).stock || getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            setError('')
          }}
          aria-label={label}
          aria-invalid={Boolean(error)}
          className={`min-h-11 w-24 rounded-lg border bg-white px-3 text-base outline-none transition focus:border-ink ${error ? 'border-sale' : 'border-sand-200'}`}
        />
        <button
          type="submit"
          disabled={!changed || saving}
          aria-label={`Enregistrer le stock : ${label}`}
          className="flex min-h-11 min-w-14 items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-sand-200 disabled:text-sand-500"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : 'OK'}
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-sale">{error}</p>}
    </form>
  )
}

export default StockEditor