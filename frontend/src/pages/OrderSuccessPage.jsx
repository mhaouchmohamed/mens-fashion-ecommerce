import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, MessageCircle } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import { LAST_ORDER_KEY, SITE } from '../utils/constants'
import { formatPrice } from '../utils/format'

// Lit la dernière commande. Renvoie null si absente, illisible ou incomplète.
function loadLastOrder() {
  try {
    const order = JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY))

    if (order && order.order_number && Array.isArray(order.items) && typeof order.total === 'number') {
      return order
    }
  } catch {
    // JSON corrompu ou stockage bloqué : on traite comme "aucune commande"
  }

  return null
}

function OrderSuccessPage() {
  const toast = useToast()
  const [order] = useState(loadLastOrder)
  const [copied, setCopied] = useState(false)

  usePageTitle('Commande confirmée')

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(order.order_number)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Copie impossible. Notez le numéro manuellement.')
    }
  }

  // Page ouverte sans commande récente
  if (!order) {
    return (
      <div className="container-page py-8 sm:py-12">
        <EmptyState
          title="Aucune commande à afficher."
          message="Cette page apparaît juste après la validation d'une commande."
        >
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center rounded-full bg-ink px-8 font-semibold text-white transition hover:bg-accent"
          >
            Retour à la boutique
          </Link>
        </EmptyState>
      </div>
    )
  }

  const whatsappText = encodeURIComponent(`Bonjour, j'ai passé la commande ${order.order_number}.`)

  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      {/* Remerciement */}
      <div className="text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10 text-success">
          <Check size={36} strokeWidth={3} />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Merci pour votre commande !</h1>
        <p className="mx-auto mt-3 max-w-md text-sand-700">
          Notre équipe vous contactera prochainement pour confirmer votre commande.
        </p>
      </div>

      {/* Numéro et total */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-sand-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-sand-500">Numéro de commande</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="break-all font-display text-lg font-bold">{order.order_number}</p>
            <button
              type="button"
              onClick={copyNumber}
              aria-label="Copier le numéro de commande"
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-sand-200 transition hover:border-ink"
            >
              {copied ? <Check size={18} className="text-success" /> : <Copy size={18} />}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-sand-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-sand-500">Montant à payer</p>
          <p className="mt-2 font-display text-2xl font-extrabold">{formatPrice(order.total)}</p>
          <p className="mt-1 text-xs text-sand-700">Paiement à la livraison (COD)</p>
        </div>
      </div>

      {/* Livraison */}
      <section className="mt-4 rounded-xl border border-sand-200 bg-white p-5">
        <h2 className="font-display text-lg font-bold">Informations de livraison</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
            <dt className="w-28 shrink-0 text-sand-700">Nom</dt>
            <dd className="font-medium">{order.customer_name}</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
            <dt className="w-28 shrink-0 text-sand-700">Téléphone</dt>
            <dd className="font-medium">{order.customer_phone}</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
            <dt className="w-28 shrink-0 text-sand-700">Adresse</dt>
            <dd className="font-medium">
              {order.address}
              <br />
              {order.city}, {order.region}
            </dd>
          </div>
          {order.note && (
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
              <dt className="w-28 shrink-0 text-sand-700">Note</dt>
              <dd className="font-medium">{order.note}</dd>
            </div>
          )}
        </dl>
      </section>

      {/* Produits commandés */}
      <section className="mt-4 rounded-xl border border-sand-200 bg-white p-5">
        <h2 className="font-display text-lg font-bold">Produits commandés</h2>

        <ul className="mt-4 divide-y divide-sand-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0">
              <div className="min-w-0">
                <p className="font-medium">{item.product_name}</p>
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

        <dl className="mt-2 space-y-2 border-t border-sand-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-sand-700">Sous-total</dt>
            <dd className="font-medium">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sand-700">Livraison</dt>
            <dd className={`font-medium ${order.shipping_cost === 0 ? 'text-success' : ''}`}>
              {order.shipping_cost === 0 ? 'Gratuite' : formatPrice(order.shipping_cost)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-sand-200 pt-3 text-base">
            <dt className="font-bold">Total</dt>
            <dd className="text-lg font-extrabold">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/"
          className="flex min-h-12 items-center justify-center rounded-full bg-ink px-8 font-semibold text-white transition hover:bg-accent"
        >
          Retour à la boutique
        </Link>
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink px-8 font-semibold transition hover:bg-ink hover:text-white"
        >
          <MessageCircle size={18} /> Nous contacter sur WhatsApp
        </a>
      </div>
    </div>
  )
}

export default OrderSuccessPage