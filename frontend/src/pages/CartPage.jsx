import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import CartItem from '../components/CartItem'
import EmptyState from '../components/EmptyState'
import OrderSummary from '../components/OrderSummary'
import PageHeader from '../components/PageHeader'
import { useCart } from '../hooks/useCart'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'

function CartPage() {
  const { items, clearCart } = useCart()
  const toast = useToast()

  usePageTitle('Panier')

  function handleClear() {
    if (window.confirm('Voulez-vous vraiment vider votre panier ?')) {
      clearCart()
      toast.info('Votre panier a été vidé.')
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-8 sm:py-12">
        <PageHeader title="Panier" />
        <EmptyState title="Votre panier est vide." message="Découvrez notre collection et ajoutez vos pièces préférées.">
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-8 font-semibold text-white transition hover:bg-accent"
          >
            <ShoppingBag size={18} /> Continuer mes achats
          </Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <PageHeader title="Panier" />

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-12">
        <section aria-label="Articles du panier">
          <ul className="divide-y divide-sand-200">
            {items.map((item) => (
              <CartItem key={item.key} item={item} />
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-sand-200 pt-6">
            <Link to="/products" className="text-sm font-semibold underline transition hover:text-accent">
              ← Continuer mes achats
            </Link>
            <button type="button" onClick={handleClear} className="text-sm font-medium text-sale hover:underline">
              Vider le panier
            </button>
          </div>
        </section>

        <div className="lg:sticky lg:top-24">
          <OrderSummary>
            <Link
              to="/checkout"
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 font-semibold text-white transition hover:bg-accent"
            >
              Passer la commande
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  )
}

export default CartPage