export const PER_PAGE = 12

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'popular', label: 'Plus populaires' },
]

// Les paramètres d'URL qui sont des "filtres" (le tri et la page sont gérés à part)
export const FILTER_KEYS = ['category', 'min_price', 'max_price', 'size', 'color', 'in_stock', 'on_sale']

// Pastilles de couleur du panneau de filtres (couleur inconnue : gris neutre)
const COLOR_SWATCHES = {
  Noir: '#111111',
  Blanc: '#ffffff',
  Gris: '#9ca3af',
  Bleu: '#2563eb',
  Beige: '#d8c6a5',
  Kaki: '#7a7f4a',
  Rouge: '#d62828',
  Vert: '#2e7d32',
  Marron: '#6b4226',
}

export const getSwatch = (color) => COLOR_SWATCHES[color] ?? '#d1d5db'

function toPrice(value) {
  if (value === null || value === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : undefined
}

// URLSearchParams => objet de filtres propres (undefined = filtre absent, ignoré par Axios)
export function parseFilters(searchParams) {
  const sort = searchParams.get('sort')
  const page = parseInt(searchParams.get('page'), 10)

  return {
    category: searchParams.get('category') || undefined,
    min_price: toPrice(searchParams.get('min_price')),
    max_price: toPrice(searchParams.get('max_price')),
    size: searchParams.get('size') || undefined,
    color: searchParams.get('color') || undefined,
    in_stock: searchParams.get('in_stock') === '1' ? 1 : undefined,
    on_sale: searchParams.get('on_sale') === '1' ? 1 : undefined,
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? sort : undefined,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
  }
}

export function countActiveFilters(filters) {
  return FILTER_KEYS.filter((key) => filters[key] !== undefined).length
}