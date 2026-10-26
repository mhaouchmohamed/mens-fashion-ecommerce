import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ImageOff, Trash2 } from 'lucide-react'
import QuantitySelector from './QuantitySelector'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { MAX_QUANTITY_PER_LINE } from '../utils/constants'
import { formatPrice } from '../utils/format'

function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart()
  const toast = useToast()
  const [imageFailed, setImageFailed] = useState(false)

  const url = `/product/${item.slug}`
  const max = item.max_quantity ?? MAX_QUANTITY_PER_LINE
  const options = [item.size && `Taille : ${item.size}`, item.color && `Couleur : ${item.color}`].filter(Boolean)

  function handleRemove() {
    removeFromCart(item.key)
    toast.info(`« ${item.name} » retiré du panier.`)
  }

  return (
    <li className="flex gap-4 py-5 first:pt-0">
      <Link to={url} className="block aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:w-28">
        {item.image && !imageFailed ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-sand-500">
            <ImageOff size={24} />
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold">
              <Link to={url} className="transition hover:text-accent">{item.name}</Link>
            </h3>
            {options.length > 0 && <p className="mt-1 text-sm text-sand-700">{options.join(' · ')}</p>}
            <p className="mt-1 text-sm text-sand-500">{formatPrice(item.price)} l'unité</p>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Supprimer ${item.name} du panier`}
            className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-full text-sand-500 transition hover:bg-sale/10 hover:text-sale"
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <QuantitySelector value={item.quantity} onChange={(qty) => updateQuantity(item.key, qty)} max={max} />
          <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
        </div>

        {item.quantity >= max && (
          <p className="mt-2 text-xs text-warning">Quantité maximale atteinte pour cet article.</p>
        )}
      </div>
    </li>
  )
}

export default CartItem