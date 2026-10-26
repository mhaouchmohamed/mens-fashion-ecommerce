import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Loader2, MessageCircle, Phone } from 'lucide-react'
import ConfirmModal from '../../components/ConfirmModal'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import OrderStatusBadge from '../../components/OrderStatusBadge'
import { useApi } from '../../hooks/useApi'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../utils/apiErrors'
import { formatDateTime, formatPrice, toWhatsappNumber } from '../../utils/format'
import { ORDER_STATUS } from '../../utils/orderStatus'

// Étapes du workflow COD (l'annulation est gérée à part)
const FLOW = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered']

const ACTION_LABEL = {
  confirmed: 'Confirmer la commande',
  preparing: 'Passer en préparation',
  shipped: 'Marquer comme expédiée',
  delivered: 'Marquer comme livrée',
  cancelled: 'Annuler la commande',
}

function Card({ title, children }) {
  return (
    <section className="rounded-xl border border-sand-200 bg-white p-4 sm:p-5">
      <h2 className="mb-4 font-display text-lg font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <dt className="w-28 shrink-0 text-sand-700">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

function AdminOrderDetailPage() {
  const { id } = useParams()
  const toast = useToast()
  const order = useApi(() => adminService.order(id), [id])

  const [updating, setUpdating] = useState(null) // statut en cours d'envoi
  const [confirmCancel, setConfirmCancel] = useState(false)

  usePageTitle(order.data ? `Commande ${order.data.order_number}` : 'Commande')

  async function changeStatus(status) {
    setUpdating(status)

    try {
      await adminService.updateOrderStatus(id, status)
      toast.success(`Statut mis à jour : ${ORDER_STATUS[status].label}.`)
    } catch (error) {
      toast.error(getErrorMessage(error)) // ex. « Changement impossible : ... »
    } finally {
      setConfirmCancel(false)
      setUpdating(null)
      order.reload() // relit la commande : les boutons restent toujours à jour
    }
  }

  const notFound = order.error?.response?.status === 404

  const back = (
    <Link to="/admin/orders" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-sand-700 transition hover:text-ink">
      <ArrowLeft size={16} /> Retour aux commandes
    </Link>
  )

  if (order.loading && !order.data) {
    return (
      <div className="mx-auto max-w-5xl">
        {back}
        <div className="space-y-4" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-40 animate-pulse rounded-xl bg-sand-100" />
          ))}
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-5xl">
        {back}
        <EmptyState title="Commande introuvable." message="Cette commande n'existe pas." />
      </div>
    )
  }

  if (order.error && !order.data) {
    return (
      <div className="mx-auto max-w-5xl">
        {back}
        <ErrorState message={getErrorMessage(order.error)} onRetry={order.reload} />
      </div>
    )
  }

  const data = order.data
  const cancelled = data.status === 'cancelled'
  const currentIndex = FLOW.indexOf(data.status)
  const transitions = data.allowed_transitions
  const whatsapp = `https://wa.me/${toWhatsappNumber(data.customer_phone)}?text=${encodeURIComponent(
    `Bonjour ${data.customer_name}, nous vous contactons au sujet de votre commande ${data.order_number}.`,
  )}`

  return (
    <div className="mx-auto max-w-5xl">
      {back}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{data.order_number}</h1>
          <p className="text-sm text-sand-700">Passée le {formatDateTime(data.created_at)}</p>
        </div>
        <OrderStatusBadge status={data.status} />
      </div>

      <div className="space-y-6">
        {/* Workflow et actions */}
        <Card title="Statut de la commande">
          {cancelled ? (
            <p className="rounded-lg bg-sale/10 px-4 py-3 text-sm font-medium text-sale">
              Commande annulée. Le stock des articles a été remis en vente.
            </p>
          ) : (
            <ol className="flex items-start justify-between gap-1">
              {FLOW.map((key, index) => {
                const done = index <= currentIndex

                return (
                  <li key={key} className="flex flex-1 flex-col items-center gap-1.5 text-center">
                    <span
                      className={`flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                        done ? 'bg-ink text-white' : 'bg-sand-100 text-sand-500'
                      }`}
                    >
                      {done ? <Check size={16} /> : index + 1}
                    </span>
                    <span className={`text-[11px] leading-tight sm:text-xs ${done ? 'font-semibold' : 'text-sand-500'}`}>
                      {ORDER_STATUS[key].label}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}

          {transitions.length > 0 ? (
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {transitions.map((status) => {
                const isCancel = status === 'cancelled'

                return (
                  <button
                    key={status}
                    type="button"
                    disabled={updating !== null}
                    onClick={() => (isCancel ? setConfirmCancel(true) : changeStatus(status))}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isCancel
                        ? 'border border-sale text-sale hover:bg-sale hover:text-white'
                        : 'bg-ink text-white hover:bg-accent'
                    }`}
                  >
                    {updating === status && <Loader2 size={16} className="animate-spin" />}
                    {ACTION_LABEL[status]}
                  </button>
                )
              })}
            </div>
          ) : (
            !cancelled && <p className="mt-4 text-sm text-sand-700">Commande terminée : aucun changement de statut possible.</p>
          )}
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Client">
            <dl className="space-y-3 text-sm">
              <Row label="Nom">{data.customer_name}</Row>
              <Row label="Téléphone">
                <a href={`tel:${data.customer_phone}`} className="underline hover:text-accent">{data.customer_phone}</a>
              </Row>
              {data.customer_email && <Row label="Email">{data.customer_email}</Row>}
              <Row label="Ville">{data.city}</Row>
              <Row label="Région">{data.region}</Row>
              <Row label="Adresse"><span className="whitespace-pre-line">{data.address}</span></Row>
              {data.note && <Row label="Note"><span className="whitespace-pre-line">{data.note}</span></Row>}
            </dl>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href={`tel:${data.customer_phone}`} className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink px-5 text-sm font-semibold transition hover:bg-ink hover:text-white">
                <Phone size={16} /> Appeler
              </a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink px-5 text-sm font-semibold transition hover:bg-ink hover:text-white">
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </Card>

          <Card title="Récapitulatif">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-sand-700">Sous-total</dt>
                <dd className="font-medium">{formatPrice(data.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sand-700">Livraison</dt>
                <dd className={`font-medium ${data.shipping_cost === 0 ? 'text-success' : ''}`}>
                  {data.shipping_cost === 0 ? 'Gratuite' : formatPrice(data.shipping_cost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand-200 pt-3 text-base">
                <dt className="font-bold">Total à encaisser</dt>
                <dd className="text-xl font-extrabold">{formatPrice(data.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sand-700">Paiement</dt>
                <dd className="font-medium">À la livraison (COD)</dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card title={`Produits (${data.items.length})`}>
          <ul className="divide-y divide-sand-200">
            {data.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  {item.product_id ? (
                    <Link to={`/admin/products/${item.product_id}/edit`} className="font-medium transition hover:text-accent">
                      {item.product_name}
                    </Link>
                  ) : (
                    <p className="font-medium">{item.product_name} <span className="text-xs text-sand-500">(produit supprimé)</span></p>
                  )}
                  <p className="text-sm text-sand-700">
                    {[item.size && `Taille ${item.size}`, item.color].filter(Boolean).join(' · ')}
                    {(item.size || item.color) && ' · '}
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold">{formatPrice(item.subtotal)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <ConfirmModal
        open={confirmCancel}
        title="Annuler cette commande ?"
        message="Les articles seront automatiquement remis en stock. Une commande annulée ne peut plus être modifiée."
        confirmLabel="Annuler la commande"
        cancelLabel="Retour"
        loading={updating === 'cancelled'}
        onConfirm={() => changeStatus('cancelled')}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  )
}

export default AdminOrderDetailPage