import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown, ImageOff, Search } from 'lucide-react'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import StockBadge from '../../components/StockBadge'
import StockEditor from '../../components/StockEditor'
import { useApi } from '../../hooks/useApi'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../utils/apiErrors'

const STATUSES = ['in_stock', 'low_stock', 'out_of_stock']

const SUMMARY_CARDS = [
  { key: 'total', status: '', label: 'Produits', className: 'text-ink' },
  { key: 'in_stock', status: 'in_stock', label: 'En stock', className: 'text-success' },
  { key: 'low_stock', status: 'low_stock', label: 'Stock faible', className: 'text-warning' },
  { key: 'out_of_stock', status: 'out_of_stock', label: 'Rupture', className: 'text-sale' },
]

const selectClass =
  'min-h-11 rounded-full border border-sand-200 bg-white px-4 text-base outline-none transition focus:border-ink'

// Une ligne de produit : stock modifiable, ou liste de variantes dépliable
function InventoryRow({ product, onSaveProduct, onSaveVariant }) {
  const [open, setOpen] = useState(false)

  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_7rem_8.5rem_13rem]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex aspect-[4/5] w-11 shrink-0 items-center justify-center overflow-hidden rounded bg-sand-100 text-sand-500">
            {product.main_image ? (
              <img src={product.main_image} alt="" loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <ImageOff size={16} />
            )}
          </span>
          <div className="min-w-0">
            <Link to={`/admin/products/${product.id}/edit`} className="block truncate font-medium transition hover:text-accent">
              {product.name}
            </Link>
            <p className="truncate text-xs text-sand-500">
              {product.reference} · {product.category}
              {!product.is_active && ' · Inactif'}
            </p>
          </div>
        </div>

        <p className="text-sm md:text-base">
          <span className="text-sand-700 md:hidden">Stock : </span>
          <span className="font-bold">{product.stock}</span>
        </p>

        <div><StockBadge status={product.stock_status} /></div>

        <div>
          {product.has_variants ? (
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-4 text-sm font-semibold transition hover:bg-ink hover:text-white"
            >
              {product.variants.length} variante{product.variants.length > 1 ? 's' : ''}
              <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <StockEditor value={product.stock} label={`Stock de ${product.name}`} onSave={(stock) => onSaveProduct(product, stock)} />
          )}
        </div>
      </div>

      {open && (
        <ul className="mt-3 divide-y divide-sand-200 rounded-lg bg-sand-100/60 px-3 sm:px-4">
          {product.variants.map((variant) => {
            const name = [variant.size, variant.color].filter(Boolean).join(' · ')

            return (
              <li key={variant.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <p className="w-28 text-sm font-medium">{name}</p>
                  <StockBadge status={variant.stock_status} />
                </div>
                <StockEditor value={variant.stock} label={`Stock ${name} de ${product.name}`} onSave={(stock) => onSaveVariant(variant, stock)} />
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}

function AdminInventoryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()

  const rawStatus = searchParams.get('status')
  const status = STATUSES.includes(rawStatus) ? rawStatus : ''
  const category = searchParams.get('category') ?? ''
  const q = searchParams.get('q') ?? ''
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const [search, setSearch] = useState(q)

  usePageTitle('Inventaire')

  const inventory = useApi(
    () =>
      adminService.inventory({
        status: status || undefined,
        category: category || undefined,
        q: q.length >= 2 ? q : undefined,
        page: page > 1 ? page : undefined,
        per_page: 20,
      }),
    [searchParams.toString()],
  )
  const categories = useApi(() => adminService.categories(), [])

  const list = inventory.data?.data ?? []
  const meta = inventory.data?.meta
  const summary = inventory.data?.summary
  const hasFilters = Boolean(status || category || q)

  function updateParams(changes, { keepPage = false } = {}) {
    const next = new URLSearchParams(searchParams)

    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key)
      else next.set(key, String(value))
    })

    if (!keepPage) next.delete('page')
    setSearchParams(next)
  }

  function handleSearch(event) {
    event.preventDefault()
    const value = search.trim()
    if (value.length === 1) return
    updateParams({ q: value })
  }

  function resetFilters() {
    setSearch('')
    setSearchParams({})
  }

  // Les erreurs sont gérées par StockEditor (message sous le champ)
  async function saveProduct(product, stock) {
    await adminService.setProductStock(product.id, stock)
    toast.success(`Stock de « ${product.name} » mis à jour.`)
    inventory.reload()
  }

  async function saveVariant(variant, stock) {
    await adminService.setVariantStock(variant.id, stock)
    toast.success('Stock de la variante mis à jour.')
    inventory.reload()
  }

  let content
  if (inventory.error && !inventory.data) {
    content = <ErrorState message={getErrorMessage(inventory.error)} onRetry={inventory.reload} />
  } else if (inventory.loading && !inventory.data) {
    content = (
      <div className="space-y-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-lg bg-sand-100" />
        ))}
      </div>
    )
  } else if (list.length === 0) {
    content = (
      <EmptyState title="Aucun produit trouvé." message={hasFilters ? 'Essayez de modifier votre recherche ou vos filtres.' : undefined}>
        {hasFilters && (
          <button type="button" onClick={resetFilters} className="inline-flex min-h-11 items-center rounded-full border border-ink px-6 text-sm font-semibold transition hover:bg-ink hover:text-white">
            Réinitialiser les filtres
          </button>
        )}
      </EmptyState>
    )
  } else {
    content = (
      <>
        <div className="rounded-xl border border-sand-200 bg-white">
          {/* En-têtes (desktop) */}
          <div className="hidden grid-cols-[minmax(0,1fr)_7rem_8.5rem_13rem] gap-3 border-b border-sand-200 bg-sand-100/60 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-sand-700 md:grid">
            <span>Produit</span>
            <span>Stock</span>
            <span>Statut</span>
            <span>Action</span>
          </div>

          <ul className={`divide-y divide-sand-200 p-4 sm:px-5 ${inventory.loading ? 'opacity-50' : ''}`}>
            {list.map((product) => (
              <InventoryRow key={product.id} product={product} onSaveProduct={saveProduct} onSaveVariant={saveVariant} />
            ))}
          </ul>
        </div>

        <Pagination meta={meta} onChange={(target) => updateParams({ page: target > 1 ? target : '' }, { keepPage: true })} />
      </>
    )
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Inventaire</h1>
        <p className="text-sm text-sand-700">Les produits en rupture et en stock faible apparaissent en premier.</p>
      </div>

      {/* Compteurs globaux : cliquer filtre la liste */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => updateParams({ status: card.status })}
            aria-pressed={status === card.status}
            className={`rounded-xl border bg-white p-4 text-left transition hover:border-ink ${status === card.status ? 'border-ink' : 'border-sand-200'}`}
          >
            <p className="text-xs text-sand-700">{card.label}</p>
            <p className={`font-display text-2xl font-extrabold ${card.className}`}>{summary ? summary[card.key] : '–'}</p>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <form onSubmit={handleSearch} role="search" className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sand-500" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom, référence ou catégorie (Entrée pour chercher)"
            aria-label="Rechercher un produit"
            className="min-h-11 w-full rounded-full border border-sand-200 bg-white py-2 pl-11 pr-4 text-base outline-none transition focus:border-ink"
          />
        </form>

        <label htmlFor="inv-category" className="sr-only">Catégorie</label>
        <select id="inv-category" value={category} onChange={(e) => updateParams({ category: e.target.value })} className={selectClass}>
          <option value="">Toutes les catégories</option>
          {(categories.data ?? []).map((item) => (
            <option key={item.id} value={item.slug}>{item.name}</option>
          ))}
        </select>
      </div>

      {content}
    </>
  )
}

export default AdminInventoryPage