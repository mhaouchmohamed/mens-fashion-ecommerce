import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertTriangle, Loader2 } from 'lucide-react'
import CheckoutForm from '../components/CheckoutForm'
import OrderSummary from '../components/OrderSummary'
import PageHeader from '../components/PageHeader'
import { useCart } from '../hooks/useCart'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import { orderService } from '../services/orderService'
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors'
import { LAST_ORDER_KEY } from '../utils/constants'

function CheckoutPage() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const toast = useToast()

  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState(null) // erreurs Laravel sous les champs
  const [itemErrors, setItemErrors] = useState([]) // erreurs de stock / produit indisponible
  const [formError, setFormError] = useState('') // erreur générale (serveur éteint, 429...)
  const completed = useRef(false) // true une fois la commande créée
  const bannerRef = useRef(null)

  usePageTitle('Commande')

  // Les erreurs de stock s'affichent en haut : on remonte pour que l'utilisateur les voie
  useEffect(() => {
    if (itemErrors.length > 0) {
      bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [itemErrors])

  // Panier vide : retour au panier... sauf juste après une commande réussie
  if (items.length === 0) {
    return completed.current ? null : <Navigate to="/cart" replace />
  }

  async function handleSubmit(values) {
    if (submitting) return // sécurité contre le double clic

    setSubmitting(true)
    setFieldErrors(null)
    setItemErrors([])
    setFormError('')

    try {
      const order = await orderService.create({
        ...values,
        // Seulement des identifiants et des quantités : Laravel recalcule les prix
        items: items.map(({ product_id, quantity, size, color }) => ({ product_id, quantity, size, color })),
      })

      // On garde la commande (numéro, total officiel...) pour la page de confirmation
      try {
        sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order))
      } catch {
        // Stockage bloqué : la commande est quand même créée
      }

      completed.current = true
      clearCart()
      toast.success('Commande confirmée !')
      navigate('/order-success', { replace: true })
    } catch (error) {
      const errors = getFieldErrors(error)
      const entries = Object.entries(errors)

      // Clés "items", "items.0"... : problèmes de panier. Les autres : champs du formulaire.
      const itemMessages = entries.filter(([key]) => key.startsWith('items')).map(([, message]) => message)
      const fields = Object.fromEntries(entries.filter(([key]) => !key.startsWith('items')))

      setFieldErrors(Object.keys(fields).length > 0 ? fields : null)
      setItemErrors(itemMessages)

      // Aucune erreur de validation : problème général (réseau, 429, 500...)
      if (entries.length === 0) setFormError(getErrorMessage(error))

      setSubmitting(false)
    }
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <PageHeader
        title="Finaliser ma commande"
        description="Renseignez vos informations de livraison. Vous payez à la réception."
      />

      {itemErrors.length > 0 && (
        <div ref={bannerRef} role="alert" className="mb-8 rounded-xl border border-warning/40 bg-warning/10 p-5">
          <p className="flex items-center gap-2 font-semibold text-warning">
            <AlertTriangle size={20} /> Votre panier doit être mis à jour
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
            {itemErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
          <Link
            to="/cart"
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent"
          >
            Modifier mon panier
          </Link>
        </div>
      )}

      {formError && (
        <div role="alert" className="mb-8 rounded-xl bg-sale/10 px-5 py-4 text-sm font-medium text-sale">
          {formError}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-12">
        <CheckoutForm onSubmit={handleSubmit} serverErrors={fieldErrors} />

        <div className="lg:sticky lg:top-24">
          <OrderSummary showItems>
            {/* form="checkout-form" : ce bouton, hors du <form>, le soumet quand même */}
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 size={18} className="animate-spin" />}
              {submitting ? 'Envoi en cours...' : 'Confirmer ma commande'}
            </button>
            <Link to="/cart" className="mt-3 block text-center text-sm font-medium underline transition hover:text-accent">
              Modifier mon panier
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage