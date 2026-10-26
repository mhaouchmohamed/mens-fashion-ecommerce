import { Banknote, Truck } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { FREE_SHIPPING_THRESHOLD } from '../utils/constants'
import { formatPrice } from '../utils/format'

// children : bouton(s) d'action affiché(s) sous le total
function OrderSummary({ children, showItems = false }) {
  const { items, subtotal, shippingCost, total, itemCount } = useCart()

  const missing = FREE_SHIPPING_THRESHOLD - subtotal
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <aside className="rounded-xl border border-sand-200 bg-white p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold">Récapitulatif</h2>

            {/* Liste des articles (utilisée au checkout) */}
      {showItems && (
        <ul className="mt-4 max-h-64 divide-y divide-sand-200 overflow-y-auto">
          {items.map((item) => (
            <li key={item.key} className="flex items-start justify-between gap-3 py-3 first:pt-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-sand-700">
                  {[item.size && `Taille ${item.size}`, item.color].filter(Boolean).join(' · ')}
                  {(item.size || item.color) && ' · '}
                  {item.quantity} × {formatPrice(item.price)}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
      )}

      {/* Progression vers la livraison gratuite */}
      <div className="mt-4 rounded-lg bg-sand-100 p-3">
        <p className="flex items-center gap-2 text-sm">
          <Truck size={18} className="shrink-0 text-accent" />
          {missing > 0 ? (
            <span>
              Plus que <strong>{formatPrice(missing)}</strong> pour la livraison gratuite.
            </span>
          ) : (
            <strong className="text-success">Livraison gratuite !</strong>
          )}
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label="Progression vers la livraison gratuite"
          className="mt-2 h-2 overflow-hidden rounded-full bg-sand-200"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${missing > 0 ? 'bg-accent' : 'bg-success'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-sand-700">Sous-total ({itemCount} article{itemCount > 1 ? 's' : ''})</dt>
          <dd className="font-medium">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-sand-700">Livraison</dt>
          <dd className={`font-medium ${shippingCost === 0 ? 'text-success' : ''}`}>
            {shippingCost === 0 ? 'Gratuite' : formatPrice(shippingCost)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-sand-200 pt-4 text-base">
          <dt className="font-bold">Total</dt>
          <dd className="text-xl font-extrabold">{formatPrice(total)}</dd>
        </div>
      </dl>

      <p className="mt-4 flex items-start gap-2 text-xs text-sand-700">
        <Banknote size={16} className="mt-0.5 shrink-0 text-accent" />
        Paiement à la livraison : vous payez lors de la réception de votre commande.
      </p>

      {children && <div className="mt-5">{children}</div>}
    </aside>
  )
}

export default OrderSummary