import { RotateCw } from 'lucide-react'

// Affiché quand un appel API échoue. onRetry relance la requête.
function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-sale/30 bg-sale/5 px-6 py-10 text-center">
      <p className="font-medium text-sale">{message || 'Une erreur est survenue.'}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-6 text-sm font-semibold transition hover:bg-ink hover:text-white"
        >
          <RotateCw size={16} /> Réessayer
        </button>
      )}
    </div>
  )
}

export default ErrorState