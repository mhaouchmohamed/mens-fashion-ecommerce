import { Minus, Plus } from 'lucide-react'

// value : quantité actuelle | onChange(nouvelleQuantité) | max : plafond (stock, 10 maximum)
function QuantitySelector({ value, onChange, min = 1, max = 10 }) {
  const button =
    'flex size-11 items-center justify-center transition hover:bg-sand-100 disabled:cursor-not-allowed disabled:text-sand-200 disabled:hover:bg-transparent'

  return (
    <div className="inline-flex items-center rounded-full border border-sand-200 bg-white">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Diminuer la quantité"
        className={`${button} rounded-l-full`}
      >
        <Minus size={18} />
      </button>
      <span className="min-w-10 text-center font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Augmenter la quantité"
        className={`${button} rounded-r-full`}
      >
        <Plus size={18} />
      </button>
    </div>
  )
}

export default QuantitySelector