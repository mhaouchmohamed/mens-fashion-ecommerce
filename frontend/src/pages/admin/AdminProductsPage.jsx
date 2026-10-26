import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, ImageOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import ConfirmModal from '../../components/ConfirmModal'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import { useApi } from '../../hooks/useApi'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../utils/apiErrors'
import { LOW_STOCK_THRESHOLD } from '../../utils/constants'
import { formatPrice } from '../../utils/format'

const selectClass =
  'min-h-11 rounded-full border border-sand-200 bg-white px-4 text-base outline-none transition focus:border-ink'

function Thumb({ src, name }) {
  return (
    <span className="flex aspect-[4/5] w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-sand-100 text-sand-500">
      {src ? <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" /> : <ImageOff size={18} />}
    </span>
  )
}

function StockLabel({ stock }) {
  if (stock === 0) return <span className="font-semibold text-sale">Rupture</span>
  if (stock <= LOW_STOCK_THRESHOLD) return <span className="font-semibold text-warning">{stock} (faible)</span>
  return <span>{stock}</span>
}

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-success/15 text-success' : 'bg-sand-100 text-sand-700'}`}>
      {active ? 'Actif' : 'Inactif'}
    </span>
  )
}

function RowActions({ product, onDelete }) {
  const button = 'flex size-11 items-center justify-center rounded-full transition hover:bg-sand-100'

  return (
    <div className="flex items-center">
      {/* Un produit inactif donne "introuvable" dans la boutique (volontaire) */}
      <Link to={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Voir ${product.name} dans la boutique`} className={button}>
        <Eye size={18} />
      </Link>
      <Link to={`/admin/products/${product.id}/edit`} aria-label={`Modifier ${product.name}`} className={button}>
        <Pencil size={18} />
      </Link>
      <button type="button" onClick={() => onDelete(product)} aria-label={`Supprimer ${product.name}`} className={`${button} text-sale hover:bg-sale/10`}>
        <Trash2 size={18} />
      </button>
    </div>
  )
}

function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()

  const q = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? ''
  const rawStatus = searchParams.get('status')
  const status = rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : ''
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const [search, setSearch] = useState(q)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  usePageTitle('Produits')

  const products = useApi(
    () =>
      adminService.products({
        q: q.length >= 2 ? q : undefined,
        category: category || undefined,
        status: status || undefined,
        page: page > 1 ? page : undefined,
        per_page: 15,
      }),
    [searchParams.toString()],
  )
  const categories = useApi(() => adminService.categories(), [])

  const list = products.data?.data ?? []
  const meta = products.data?.meta
  const hasFilters = Boolean(q || category || status)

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
    if (value.length === 1) return // Laravel exige au moins 2 caractères
    updateParams({ q: value })
  }

  function resetFilters() {
    setSearch('')
    setSearchParams({})
  }

  async function confirmDelete() {
    setDeleting(true)

    try {
      await adminService.deleteProduct(toDelete.id)
      toast.success('Produit supprimé.')
      setToDelete(null)

      // Dernier produit d'une page > 1 : on recule d'une page
      if (list.length === 1 && page > 1) updateParams({ page: page - 1 > 1 ? page - 1 : '' }, { keepPage: true })
      else products.reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  let content
  if (products.error) {
    content = <ErrorState message={getErrorMessage(products.error)} onRetry={products.reload} />
  } else if (products.loading && !products.data) {
    content = (
      <div className="space-y-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-lg bg-sand-100" />
        ))}
      </div>
    )
  } else if (list.length === 0) {
    content = (
      <EmptyState title="Aucun produit trouvé." message={hasFilters ? 'Essayez de modifier votre recherche ou vos filtres.' : 'Ajoutez votre premier produit.'}>
        {hasFilters ? (
          <button type="button" onClick={resetFilters} className="inline-flex min-h-11 items-center rounded-full border border-ink px-6 text-sm font-semibold transition hover:bg-ink hover:text-white">
            Réinitialiser les filtres
          </button>
        ) : (
          <Link to="/admin/products/create" className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
            + Ajouter un produit
          </Link>
        )}
      </EmptyState>
    )
  } else {
    content = (
      <>
        {/* Tableau (tablette et desktop) */}
        <div className="hidden overflow-x-auto rounded-xl border border-sand-200 bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand-200 bg-sand-100/60 text-xs uppercase tracking-wide text-sand-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Image</th>
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Référence</th>
                <th className="px-4 py-3 font-semibold">Catégorie</th>
                <th className="px-4 py-3 font-semibold">Prix</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {list.map((product) => (
                <tr key={product.id} className={products.loading ? 'opacity-50' : ''}>
                  <td className="px-4 py-3"><Thumb src={product.main_image} name={product.name} /></td>
                  <td className="max-w-56 px-4 py-3">
                    <p className="truncate font-medium">{product.name}</p>
                    {product.is_featured && <p className="text-xs text-accent">Vedette</p>}
                  </td>
                  <td className="px-4 py-3 text-sand-700">{product.reference}</td>
                  <td className="px-4 py-3 text-sand-700">{product.category?.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="font-semibold">{formatPrice(product.price)}</p>
                    {product.is_on_sale && <p className="text-xs text-sand-500 line-through">{formatPrice(product.old_price)}</p>}
                  </td>
                  <td className="px-4 py-3"><StockLabel stock={product.stock} /></td>
                  <td className="px-4 py-3"><StatusBadge active={product.is_active} /></td>
                  <td className="px-2 py-1"><RowActions product={product} onDelete={setToDelete} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cartes (mobile) */}
        <ul className={`space-y-3 md:hidden ${products.loading ? 'opacity-50' : ''}`}>
          {list.map((product) => (
            <li key={product.id} className="rounded-xl border border-sand-200 bg-white p-3">
              <div className="flex gap-3">
                <Thumb src={product.main_image} name={product.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{product.name}</p>
                  <p className="text-xs text-sand-700">{product.reference} · {product.category?.name}</p>
                  <p className="mt-1 text-sm">
                    <span className="font-bold">{formatPrice(product.price)}</span>
                    {product.is_on_sale && <span className="ml-2 text-xs text-sand-500 line-through">{formatPrice(product.old_price)}</span>}
                  </p>
                </div>
                <StatusBadge active={product.is_active} />
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-sand-200 pt-2 text-sm">
                <p>Stock : <StockLabel stock={product.stock} /></p>
                <RowActions product={product} onDelete={setToDelete} />
              </div>
            </li>
          ))}
        </ul>

        <Pagination meta={meta} onChange={(target) => updateParams({ page: target > 1 ? target : '' }, { keepPage: true })} />
      </>
    )
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Produits</h1>
          <p className="text-sm text-sand-700" aria-live="polite">
            {meta ? `${meta.total} produit${meta.total > 1 ? 's' : ''}` : 'Chargement...'}
          </p>
        </div>
        <Link to="/admin/products/create" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
          <Plus size={18} /> Ajouter un produit
        </Link>
      </div>

      {/* Recherche et filtres */}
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

        <div className="flex gap-3">
          <label htmlFor="filter-category" className="sr-only">Catégorie</label>
          <select id="filter-category" value={category} onChange={(e) => updateParams({ category: e.target.value })} className={`${selectClass} flex-1`}>
            <option value="">Toutes les catégories</option>
            {(categories.data ?? []).map((item) => (
              <option key={item.id} value={item.slug}>{item.name}</option>
            ))}
          </select>

          <label htmlFor="filter-status" className="sr-only">Statut</label>
          <select id="filter-status" value={status} onChange={(e) => updateParams({ status: e.target.value })} className={`${selectClass} flex-1`}>
            <option value="">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
        </div>
      </div>

      {content}

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Êtes-vous sûr de vouloir supprimer ce produit ?"
        message={toDelete ? `« ${toDelete.name} » et toutes ses images seront supprimés définitivement. Les commandes passées conservent leur historique. Pour seulement le cacher de la boutique, désactivez-le plutôt.` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

export default AdminProductsPage