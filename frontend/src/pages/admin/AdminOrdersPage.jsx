import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, Search } from 'lucide-react'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import OrderStatusBadge from '../../components/OrderStatusBadge'
import Pagination from '../../components/Pagination'
import { useApi } from '../../hooks/useApi'
import { usePageTitle } from '../../hooks/usePageTitle'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../utils/apiErrors'
import { formatDateTime, formatPrice } from '../../utils/format'
import { ORDER_STATUS } from '../../utils/orderStatus'

const STATUS_KEYS = Object.keys(ORDER_STATUS)

function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const rawStatus = searchParams.get('status')
  const status = STATUS_KEYS.includes(rawStatus) ? rawStatus : ''
  const q = searchParams.get('q') ?? ''
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const [search, setSearch] = useState(q)

  usePageTitle('Commandes')

  const orders = useApi(
    () =>
      adminService.orders({
        status: status || undefined,
        q: q.length >= 2 ? q : undefined,
        page: page > 1 ? page : undefined,
        per_page: 15,
      }),
    [searchParams.toString()],
  )

  const list = orders.data?.data ?? []
  const meta = orders.data?.meta
  const summary = orders.data?.summary
  const hasFilters = Boolean(status || q)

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

  const tabs = [{ key: '', label: 'Toutes', count: summary?.all }].concat(
    STATUS_KEYS.map((key) => ({ key, label: ORDER_STATUS[key].label, count: summary?.[key] })),
  )

  let content
  if (orders.error) {
    content = <ErrorState message={getErrorMessage(orders.error)} onRetry={orders.reload} />
  } else if (orders.loading && !orders.data) {
    content = (
      <div className="space-y-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-lg bg-sand-100" />
        ))}
      </div>
    )
  } else if (list.length === 0) {
    content = (
      <EmptyState
        title="Aucune commande pour le moment."
        message={hasFilters ? 'Aucune commande ne correspond à votre recherche ou à ce statut.' : 'Les commandes de vos clients apparaîtront ici.'}
      >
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
        {/* Tableau (tablette et desktop) */}
        <div className={`hidden overflow-x-auto rounded-xl border border-sand-200 bg-white md:block ${orders.loading ? 'opacity-50' : ''}`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand-200 bg-sand-100/60 text-xs uppercase tracking-wide text-sand-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Commande</th>
                <th className="px-4 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Téléphone</th>
                <th className="px-4 py-3 font-semibold">Ville</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {list.map((order) => (
                <tr key={order.id}>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">
                    <Link to={`/admin/orders/${order.id}`} className="hover:text-accent">{order.order_number}</Link>
                    <p className="text-xs font-normal text-sand-500">{order.items_count} article{order.items_count > 1 ? 's' : ''}</p>
                  </td>
                  <td className="max-w-44 truncate px-4 py-3">{order.customer_name}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-sand-700">{order.customer_phone}</td>
                  <td className="px-4 py-3 text-sand-700">{order.city}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatPrice(order.total)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-sand-700">{formatDateTime(order.created_at)}</td>
                  <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-2 py-1">
                    <Link to={`/admin/orders/${order.id}`} aria-label={`Voir la commande ${order.order_number}`} className="flex size-11 items-center justify-center rounded-full transition hover:bg-sand-100">
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cartes (mobile) */}
        <ul className={`space-y-3 md:hidden ${orders.loading ? 'opacity-50' : ''}`}>
          {list.map((order) => (
            <li key={order.id}>
              <Link to={`/admin/orders/${order.id}`} className="block rounded-xl border border-sand-200 bg-white p-4 transition hover:border-ink">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{order.order_number}</p>
                    <p className="truncate text-sm">{order.customer_name}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="mt-1 text-xs text-sand-700">{order.customer_phone} · {order.city}</p>
                <div className="mt-2 flex items-center justify-between border-t border-sand-200 pt-2 text-sm">
                  <span className="text-xs text-sand-700">{formatDateTime(order.created_at)}</span>
                  <span className="font-bold">{formatPrice(order.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <Pagination meta={meta} onChange={(target) => updateParams({ page: target > 1 ? target : '' }, { keepPage: true })} />
      </>
    )
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Commandes</h1>
        <p className="text-sm text-sand-700" aria-live="polite">
          {meta ? `${meta.total} commande${meta.total > 1 ? 's' : ''}` : 'Chargement...'}
        </p>
      </div>

      {/* Onglets par statut (défilement horizontal sur mobile) */}
      <div className="-mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Filtrer par statut" className="flex w-max gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key || 'all'}
              type="button"
              role="tab"
              aria-selected={status === tab.key}
              onClick={() => updateParams({ status: tab.key })}
              className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition ${
                status === tab.key ? 'border-ink bg-ink text-white' : 'border-sand-200 bg-white hover:border-ink'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={`rounded-full px-2 text-xs font-bold ${status === tab.key ? 'bg-white/20' : 'bg-sand-100'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSearch} role="search" className="relative mb-5 max-w-xl">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sand-500" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="N° de commande, nom ou téléphone (Entrée pour chercher)"
          aria-label="Rechercher une commande"
          className="min-h-11 w-full rounded-full border border-sand-200 bg-white py-2 pl-11 pr-4 text-base outline-none transition focus:border-ink"
        />
      </form>

      {content}
    </>
  )
}

export default AdminOrdersPage