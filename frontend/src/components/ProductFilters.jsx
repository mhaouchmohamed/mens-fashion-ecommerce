import { getSwatch } from '../utils/filters'

const chip = (active) =>
  `inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
    active ? 'border-ink bg-ink text-white' : 'border-sand-200 bg-white hover:border-ink'
  }`

const inputClass =
  'min-h-11 w-full min-w-0 flex-1 rounded-lg border border-sand-200 bg-white px-3 text-base outline-none transition focus:border-ink'

function Section({ title, children }) {
  return (
    <section className="border-b border-sand-200 py-5 first:pt-0">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-widest">{title}</h3>
      {children}
    </section>
  )
}

// filters : filtres actuels (depuis l'URL)  |  onChange({ clé: valeur }) : modifie l'URL
// facets : résultat de useApi (tailles, couleurs, prix)  |  categories : tableau ou null (masqué)
function ProductFilters({ filters, onChange, facets, categories, onReset, activeCount }) {
  const { data, loading } = facets

  function handlePriceSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    let min = String(form.get('min')).trim()
    let max = String(form.get('max')).trim()

    // Si l'utilisateur inverse min et max, on les remet dans l'ordre
    if (min !== '' && max !== '' && Number(min) > Number(max)) [min, max] = [max, min]

    onChange({ min_price: min, max_price: max })
  }

  return (
    <div>
      {categories && categories.length > 0 && (
        <Section title="Catégorie">
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!filters.category} onClick={() => onChange({ category: '' })} className={chip(!filters.category)}>
              Toutes
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={filters.category === category.slug}
                onClick={() => onChange({ category: category.slug })}
                className={chip(filters.category === category.slug)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </Section>
      )}

      <Section title="Prix (MAD)">
        {/* key : le formulaire est recréé quand l'URL change (ex. "Tout effacer") */}
        <form
          key={`${filters.min_price ?? ''}-${filters.max_price ?? ''}`}
          onSubmit={handlePriceSubmit}
          className="flex items-center gap-2"
        >
          <input
            name="min"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            defaultValue={filters.min_price ?? ''}
            placeholder={data ? String(data.price.min) : 'Min'}
            aria-label="Prix minimum"
            className={inputClass}
          />
          <span className="text-sand-500">–</span>
          <input
            name="max"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            defaultValue={filters.max_price ?? ''}
            placeholder={data ? String(data.price.max) : 'Max'}
            aria-label="Prix maximum"
            className={inputClass}
          />
          <button
            type="submit"
            className="min-h-11 shrink-0 rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-accent"
          >
            OK
          </button>
        </form>
      </Section>

      {loading && (
        <div className="space-y-3 py-5" aria-hidden="true">
          <div className="h-4 w-1/3 animate-pulse rounded bg-sand-100" />
          <div className="h-20 animate-pulse rounded-lg bg-sand-100" />
        </div>
      )}

      {data?.sizes.length > 0 && (
        <Section title="Taille">
          <div className="flex flex-wrap gap-2">
            {data.sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={filters.size === size}
                onClick={() => onChange({ size: filters.size === size ? '' : size })}
                className={chip(filters.size === size)}
              >
                {size}
              </button>
            ))}
          </div>
        </Section>
      )}

      {data?.colors.length > 0 && (
        <Section title="Couleur">
          <div className="flex flex-wrap gap-2">
            {data.colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={filters.color === color}
                onClick={() => onChange({ color: filters.color === color ? '' : color })}
                className={chip(filters.color === color)}
              >
                <span className="size-3.5 rounded-full border border-sand-200" style={{ backgroundColor: getSwatch(color) }} />
                {color}
              </button>
            ))}
          </div>
        </Section>
      )}

      <Section title="Disponibilité et promo">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={Boolean(filters.in_stock)}
            onChange={(event) => onChange({ in_stock: event.target.checked })}
            className="size-5 accent-ink"
          />
          En stock uniquement
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={Boolean(filters.on_sale)}
            onChange={(event) => onChange({ on_sale: event.target.checked })}
            className="size-5 accent-ink"
          />
          En promotion
        </label>
      </Section>

      {activeCount > 0 && (
        <button type="button" onClick={onReset} className="mt-5 text-sm font-semibold underline hover:text-accent">
          Réinitialiser les filtres
        </button>
      )}
    </div>
  )
}

export default ProductFilters