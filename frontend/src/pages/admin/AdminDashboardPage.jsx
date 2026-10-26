import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  PackageCheck,
  RotateCw,
  Wallet,
  XCircle,
} from 'lucide-react'
import BarChart from '../../components/BarChart'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import OrderStatusBadge from '../../components/OrderStatusBadge'
import StatCard from '../../components/StatCard'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../utils/apiErrors'
import { formatDateTime, formatPrice } from '../../utils/format'

const PERIODS = [
  { key: 'today', label: "Aujourd'hui" },
  { key: 'week', label: 'Cette semaine' },
  { key: 'month', label: 'Ce mois' },
  { key: 'year', label: 'Cette année' },
]

// Bloc blanc avec titre, utilisé pour chaque section du dashboard
function Card({ title, subtitle, action, children }) {
  return (
    <section className="rounded-xl border border-sand-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {subtitle && <p className="text-xs text-sand-700">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-24 rounded-xl bg-sand-100" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-20 rounded-xl bg-sand-100" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-xl bg-sand-100" />
        <div className="h-72 rounded-xl bg-sand-100" />
      </div>
    </div>
  )
}

function AdminDashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi(() => adminService.dashboard(), [])

  usePageTitle('Dashboard')

  const header = (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="text-sm text-sand-700">Bonjour {user?.name}, voici l'état de votre boutique.</p>
      </div>
      <button
        type="button"
        onClick={reload}
        disabled={loading}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 text-sm font-semibold transition hover:bg-ink hover:text-white disabled:opacity-60"
      >
        <RotateCw size={16} className={loading ? 'animate-spin' : ''} /> Actualiser
      </button>
    </div>
  )

  // Premier chargement : squelette. Lors d'une actualisation, les données restent affichées.
  if (loading && !data) {
    return (
      <>
        {header}
        <DashboardSkeleton />
      </>
    )
  }

  if (error) {
    return (
      <>
        {header}
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      </>
    )
  }

  const { stats, sales, daily, top_products: topProducts, low_stock: lowStock, recent_orders: recentOrders } = data
  const maxSold = Math.max(1, ...topProducts.map((product) => product.quantity))

  const cards = [
    { icon: Package, label: 'Produits', value: stats.total_products, to: '/admin/products' },
    { icon: ClipboardList, label: 'Commandes', value: stats.total_orders, to: '/admin/orders' },
    { icon: Clock, label: 'En attente', value: stats.pending_orders, tone: 'warning', to: '/admin/orders?status=pending' },
    { icon: CheckCircle2, label: 'Confirmées', value: stats.confirmed_orders, tone: 'accent', to: '/admin/orders?status=confirmed' },
    { icon: PackageCheck, label: 'Livrées', value: stats.delivered_orders, tone: 'success', to: '/admin/orders?status=delivered' },
    { icon: XCircle, label: 'Annulées', value: stats.cancelled_orders, tone: 'danger', to: '/admin/orders?status=cancelled' },
    { icon: Wallet, label: "Chiffre d'affaires", value: formatPrice(stats.revenue), hint: 'Commandes livrées', tone: 'success' },
    {
      icon: AlertTriangle,
      label: 'Stock faible',
      value: stats.low_stock_products,
      hint: `${stats.out_of_stock} en rupture`,
      tone: stats.low_stock_products + stats.out_of_stock > 0 ? 'warning' : 'default',
      to: '/admin/inventory',
    },
  ]

  return (
    <>
      {header}

      <div className="space-y-6">
        {/* Cartes de statistiques */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>

        {/* Ventes par période */}
        <Card title="Ventes" subtitle="Commandes non annulées">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {PERIODS.map(({ key, label }) => (
              <div key={key} className="rounded-lg bg-sand-100/70 p-4">
                <p className="text-xs text-sand-700">{label}</p>
                <p className="mt-1 font-display text-lg font-extrabold sm:text-xl">{formatPrice(sales[key].amount)}</p>
                <p className="text-xs text-sand-500">
                  {sales[key].orders} commande{sales[key].orders > 1 ? 's' : ''}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Graphiques */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Ventes par jour" subtitle="14 derniers jours (MAD)">
            <BarChart
              data={daily.map((day) => ({ label: day.label, value: day.amount }))}
              formatValue={formatPrice}
              ariaLabel="Graphique des ventes en MAD sur les 14 derniers jours"
            />
          </Card>

          <Card title="Commandes par jour" subtitle="14 derniers jours">
            <BarChart
              data={daily.map((day) => ({ label: day.label, value: day.orders }))}
              formatValue={(value) => `${value} commande${value > 1 ? 's' : ''}`}
              barClass="bg-accent"
              ariaLabel="Graphique du nombre de commandes sur les 14 derniers jours"
            />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top produits */}
          <Card title="Produits les plus vendus" subtitle="Par quantité vendue">
            {topProducts.length === 0 ? (
              <EmptyState title="Aucune vente pour le moment." />
            ) : (
              <ol className="space-y-4">
                {topProducts.map((product, index) => (
                  <li key={product.name}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <p className="min-w-0 truncate font-medium">
                        <span className="mr-2 text-sand-500">{index + 1}.</span>
                        {product.name}
                      </p>
                      <p className="shrink-0 text-xs text-sand-700">
                        {product.quantity} vendu{product.quantity > 1 ? 's' : ''} · {formatPrice(product.revenue)}
                      </p>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-100">
                      <div
                        className="h-full rounded-full bg-ink transition-all duration-500"
                        style={{ width: `${(product.quantity / maxSold) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          {/* Stock à surveiller */}
          <Card
            title="Stock à surveiller"
            subtitle="Ruptures et stocks faibles"
            action={
              <Link to="/admin/inventory" className="text-sm font-semibold underline transition hover:text-accent">
                Inventaire
              </Link>
            }
          >
            {lowStock.length === 0 ? (
              <EmptyState title="Tout est en stock." />
            ) : (
              <ul className="divide-y divide-sand-200">
                {lowStock.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-sand-500">{product.reference}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        product.stock === 0 ? 'bg-sale/10 text-sale' : 'bg-warning/15 text-warning'
                      }`}
                    >
                      {product.stock === 0 ? 'Rupture' : `${product.stock} en stock`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Dernières commandes */}
        <Card
          title="Dernières commandes"
          action={
            <Link to="/admin/orders" className="text-sm font-semibold underline transition hover:text-accent">
              Tout voir
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <EmptyState title="Aucune commande pour le moment." />
          ) : (
            <ul className="divide-y divide-sand-200">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 transition hover:bg-sand-100/60 sm:px-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{order.order_number}</p>
                      <p className="truncate text-xs text-sand-700">
                        {order.customer_name} · {order.city} · {formatDateTime(order.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} />
                      <p className="w-24 text-right text-sm font-bold">{formatPrice(order.total)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}

export default AdminDashboardPage