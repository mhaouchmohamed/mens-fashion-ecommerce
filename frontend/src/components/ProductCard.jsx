import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ImageOff } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { LOW_STOCK_THRESHOLD } from '../utils/constants'
import { formatPrice } from '../utils/format'

function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const toast = useToast()
  const [imageFailed, setImageFailed] = useState(false)

  const url = `/product/${product.slug}`
  const inStock = product.in_stock
  const hasOptions = (product.sizes?.length ?? 0) > 0 || (product.colors?.length ?? 0) > 0

  // Étiquette de disponibilité
  let stockLabel = 'En stock'
  let stockClass = 'text-success'
  if (!inStock) {
    stockLabel = 'Rupture de stock'
    stockClass = 'text-sale'
  } else if (product.stock <= LOW_STOCK_THRESHOLD) {
    stockLabel = 'Stock faible'
    stockClass = 'text-warning'
  }

  function handleAddToCart() {
    if (hasOptions) {
      toast.info('Choisissez votre taille et votre couleur.')
      navigate(url)
      return
    }

    addToCart({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      image: product.main_image,
      price: product.price,
      size: null,
      color: null,
      stock: product.stock,
    })
    toast.success(`« ${product.name} » ajouté au panier.`)
  }

  // Les deux boutons sont écrits une seule fois, puis affichés à deux endroits :
  // en surimpression au survol (desktop) et sous la carte (mobile / tablette)
  const actions = (
    <div className="flex flex-col gap-2">
      <Link
        to={url}
        className="flex min-h-11 items-center justify-center rounded-full border border-ink bg-white px-3 text-xs font-semibold transition hover:bg-ink hover:text-white sm:text-sm"
      >
        Voir le produit
      </Link>
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!inStock}
        className="flex min-h-11 items-center justify-center rounded-full bg-ink px-3 text-xs font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-sand-200 disabled:text-sand-500 sm:text-sm"
      >
        Ajouter au panier
      </button>
    </div>
  )

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/5] overflow-hidden bg-sand-100">
        <Link to={url} className="block h-full w-full" tabIndex={-1} aria-hidden="true">
          {product.main_image && !imageFailed ? (
            <img
              src={product.main_image}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sand-500">
              <ImageOff size={32} />
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
          {product.is_on_sale && (
            <span className="rounded bg-sale px-2 py-0.5 text-xs font-bold text-white">SALE</span>
          )}
        </div>
        {product.is_new && (
          <span className="pointer-events-none absolute right-2 top-2 rounded bg-ink px-2 py-0.5 text-xs font-bold text-white">
            NEW
          </span>
        )}

        {/* Rupture de stock */}
        {!inStock && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/60">
            <span className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-white">
              Rupture de stock
            </span>
          </div>
        )}

        {/* Actions au survol : desktop uniquement */}
        <div className="absolute inset-x-0 bottom-0 hidden translate-y-2 bg-linear-to-t from-ink/60 to-transparent p-3 pt-10 opacity-0 transition duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 lg:can-hover:block">
          {actions}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-xs uppercase tracking-wide text-sand-500">{product.category?.name}</p>

        <h3 className="mt-1 text-sm font-semibold sm:text-base">
          <Link to={url} className="transition hover:text-accent">
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold">{formatPrice(product.price)}</span>
          {product.is_on_sale && (
            <>
              <span className="text-sm text-sand-500 line-through">{formatPrice(product.old_price)}</span>
              <span className="text-xs font-semibold text-sale">-{product.discount_percent}%</span>
            </>
          )}
        </p>

        <p className={`mt-1 text-xs font-medium ${stockClass}`}>{stockLabel}</p>

        {/* Actions visibles sur mobile et tablette */}
        <div className="mt-auto pt-3 lg:can-hover:hidden">{actions}</div>
      </div>
    </article>
  )
}

export default ProductCard