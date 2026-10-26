import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import ErrorState from './ErrorState'
import Pagination from './Pagination'
import ProductFilters from './ProductFilters'
import ProductGrid from './ProductGrid'
import { useApi } from '../hooks/useApi'
import { categoryService } from '../services/categoryService'
import { productService } from '../services/productService'
import { getErrorMessage } from '../utils/apiErrors'
import { FILTER_KEYS, PER_PAGE, SORT_OPTIONS, countActiveFilters, parseFilters } from '../utils/filters'
import { formatPrice } from '../utils/format'

// Grille un peu plus étroite : la colonne de filtres prend de la place sur desktop
const LISTING_GRID = 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-6 xl:grid-cols-4'

// fetchProducts(params) : renvoie { data, meta, ... } (productService.list, byCategory ou search)
// scopeKey            : change quand on change de page (slug, recherche...) => nouvelle requête
// facetCategory       : slug si la page est limitée à une catégorie (le filtre catégorie est alors masqué)
function ProductListing({ fetchProducts, scopeKey, facetCategory, emptyTitle, emptyMessage }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const topRef = useRef(null)

  const filters = {
    ...parseFilters(searchParams),
    ...(facetCategory ? { category: undefined } : {}), // sur /category/x, le slug de l'URL fait foi
  }
  const activeCount = countActiveFilters(filters)

  // ----- Données -----
  const products = useApi(
    () => fetchProducts({ ...filters, per_page: PER_PAGE }),
    [scopeKey, searchParams.toString()],
  )

  const facetScope = facetCategory ?? filters.category
  const facets = useApi(() => productService.filters(facetScope), [facetScope])

  const categories = useApi(
    () => (facetCategory ? Promise.resolve([]) : categoryService.list()),
    [facetCategory],
  )

  // ----- Modifier l'URL (les filtres vivent dans l'URL) -----
  function updateFilters(changes, { keepPage = false } = {}) {
    const next = new URLSearchParams(searchParams)

    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === false) {
        next.delete(key)
      } else {
        next.set(key, value === true ? '1' : String(value))
      }
    })

    if (!keepPage) next.delete('page') // un filtre modifié => retour à la page 1
    setSearchParams(next)
  }

  function resetFilters() {
    const next = new URLSearchParams(searchParams) // garde q (recherche) et sort
    FILTER_KEYS.forEach((key) => next.delete(key))
    next.delete('page')
    setSearchParams(next)
  }

  function goToPage(page) {
    updateFilters({ page: page > 1 ? page : '' }, { keepPage: true })
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // ----- Tiroir de filtres (mobile) : Échap, blocage du défilement, fermeture si on passe en desktop -----
  useEffect(() => {
    if (!filtersOpen) return undefined

    const handleKey = (event) => event.key === 'Escape' && setFiltersOpen(false)
    const handleResize = () => window.innerWidth >= 1024 && setFiltersOpen(false)

    window.addEventListener('keydown', handleKey)
    window.addEventListener('resize', handleResize)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('resize', handleResize)
      document.body.style.overflow = ''
    }
  }, [filtersOpen])

  // ----- Affichage -----
  const result = products.data
  const list = result?.data ?? []
  const total = result?.meta?.total ?? 0

  const categoryName = (slug) => categories.data?.find((category) => category.slug === slug)?.name ?? slug

  // Pastilles des filtres actifs (clic = retirer ce filtre)
  const tags = [
    filters.category && { key: 'category', label: categoryName(filters.category), clear: { category: '' } },
    filters.min_price !== undefined && { key: 'min_price', label: `Min ${formatPrice(filters.min_price)}`, clear: { min_price: '' } },
    filters.max_price !== undefined && { key: 'max_price', label: `Max ${formatPrice(filters.max_price)}`, clear: { max_price: '' } },
    filters.size && { key: 'size', label: `Taille ${filters.size}`, clear: { size: '' } },
    filters.color && { key: 'color', label: filters.color, clear: { color: '' } },
    filters.in_stock && { key: 'in_stock', label: 'En stock', clear: { in_stock: false } },
    filters.on_sale && { key: 'on_sale', label: 'En promotion', clear: { on_sale: false } },
  ].filter(Boolean)

  return (
    <div ref={topRef} className="scroll-mt-20 lg:flex lg:items-start lg:gap-10">
      {/* Fond sombre derrière le tiroir (mobile) */}
      {filtersOpen && (
        <div onClick={() => setFiltersOpen(false)} className="fixed inset-0 z-[45] bg-ink/50 lg:hidden" />
      )}

      {/* Panneau de filtres : tiroir sur mobile, colonne collante sur desktop */}
      <aside
        aria-label="Filtres"
        className={`fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-sm flex-col bg-paper shadow-xl transition-[transform,visibility] duration-300 lg:visible lg:sticky lg:top-24 lg:z-auto lg:block lg:w-64 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:bg-transparent lg:shadow-none ${
          filtersOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-sand-200 px-5 py-3 lg:hidden">
          <p className="font-display text-lg font-bold">Filtres</p>
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            aria-label="Fermer les filtres"
            className="flex size-11 items-center justify-center rounded-full hover:bg-sand-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 lg:max-h-[calc(100vh-8rem)] lg:p-0 lg:pr-2">
          <ProductFilters
            filters={filters}
            onChange={updateFilters}
            facets={facets}
            categories={facetCategory ? null : categories.data}
            onReset={resetFilters}
            activeCount={activeCount}
          />
        </div>

        <div className="border-t border-sand-200 p-4 lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="flex min-h-12 w-full items-center justify-center rounded-full bg-ink font-semibold text-white transition hover:bg-accent"
          >
            Voir les résultats{!products.loading && ` (${total})`}
          </button>
        </div>
      </aside>

      {/* Résultats */}
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-sand-700" aria-live="polite">
            {products.loading ? 'Chargement...' : `${total} produit${total > 1 ? 's' : ''}`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 text-sm font-semibold lg:hidden"
            >
              <SlidersHorizontal size={16} /> Filtres
              {activeCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white">
                  {activeCount}
                </span>
              )}
            </button>

            <label htmlFor="sort" className="sr-only">Trier par</label>
            <select
              id="sort"
              value={filters.sort ?? 'latest'}
              onChange={(event) => updateFilters({ sort: event.target.value === 'latest' ? '' : event.target.value })}
              className="min-h-11 rounded-full border border-sand-200 bg-white px-4 text-base outline-none transition focus:border-ink"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {tags.map((tag) => (
              <button
                key={tag.key}
                type="button"
                onClick={() => updateFilters(tag.clear)}
                aria-label={`Retirer le filtre ${tag.label}`}
                className="inline-flex min-h-9 items-center gap-1 rounded-full bg-sand-100 px-3 text-xs font-medium transition hover:bg-sand-200"
              >
                {tag.label} <X size={14} />
              </button>
            ))}
            <button type="button" onClick={resetFilters} className="text-xs font-semibold underline hover:text-accent">
              Tout effacer
            </button>
          </div>
        )}

        {products.error ? (
          <ErrorState message={getErrorMessage(products.error)} onRetry={products.reload} />
        ) : (
          <ProductGrid
            products={list}
            loading={products.loading}
            skeletonCount={PER_PAGE}
            className={LISTING_GRID}
            emptyTitle={emptyTitle}
            emptyMessage={emptyMessage}
            emptyAction={
              activeCount > 0 || filters.page ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-11 items-center rounded-full border border-ink px-6 text-sm font-semibold transition hover:bg-ink hover:text-white"
                >
                  Réinitialiser les filtres
                </button>
              ) : null
            }
          />
        )}

        {!products.loading && !products.error && list.length > 0 && (
          <Pagination meta={result.meta} onChange={goToPage} />
        )}
      </div>
    </div>
  )
}

export default ProductListing