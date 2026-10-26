import { ChevronLeft, ChevronRight } from 'lucide-react'

// Exemple avec 20 pages, page 10 : [1, '…', 9, 10, 11, '…', 20]
function getPages(current, last) {
  if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1)

  const pages = new Set([1, last, current - 1, current, current + 1])
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page))
  if (current >= last - 2) [last - 1, last - 2, last - 3].forEach((page) => pages.add(page))

  const sorted = [...pages].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b)
  const result = []

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(`gap-${index}`)
    result.push(page)
  })

  return result
}

// meta : objet "meta" renvoyé par Laravel ({ current_page, last_page, ... })
function Pagination({ meta, onChange }) {
  if (!meta || meta.last_page <= 1) return null

  const { current_page: current, last_page: last } = meta
  const base = 'flex size-11 items-center justify-center rounded-full text-sm font-semibold transition'
  const arrow = `${base} border border-sand-200 hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-sand-200`

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" onClick={() => onChange(current - 1)} disabled={current <= 1} aria-label="Page précédente" className={arrow}>
        <ChevronLeft size={18} />
      </button>

      {getPages(current, last).map((page) =>
        typeof page === 'number' ? (
          <button
            key={page}
            type="button"
            onClick={() => onChange(page)}
            aria-label={`Page ${page}`}
            aria-current={page === current ? 'page' : undefined}
            className={`${base} ${page === current ? 'bg-ink text-white' : 'hover:bg-sand-100'}`}
          >
            {page}
          </button>
        ) : (
          <span key={page} className="px-1 text-sand-500">…</span>
        ),
      )}

      <button type="button" onClick={() => onChange(current + 1)} disabled={current >= last} aria-label="Page suivante" className={arrow}>
        <ChevronRight size={18} />
      </button>
    </nav>
  )
}

export default Pagination