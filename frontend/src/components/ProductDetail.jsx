import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, Share2, ShoppingBag, Truck } from 'lucide-react'
import ProductGallery from './ProductGallery'
import QuantitySelector from './QuantitySelector'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { FREE_SHIPPING_THRESHOLD, LOW_STOCK_THRESHOLD, MAX_QUANTITY_PER_LINE } from '../utils/constants'
import { getSwatch } from '../utils/filters'
import { formatPrice } from '../utils/format'

const chip = (active, dim) =>
  `inline-flex min-h-11 min-w-12 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition
   disabled:cursor-not-allowed disabled:border-sand-200 disabled:bg-sand-100 disabled:text-sand-500 disabled:line-through
   ${active ? 'border-ink bg-ink text-white' : 'border-sand-200 bg-white hover:border-ink'} ${dim && !active ? 'opacity-50' : ''}`

function ProductDetail({ product }) {
    // L'aperçu WhatsApp est généré par Laravel (/share/product/slug), pas par React
  const shareBase = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${product.name} : ${shareBase}/share/product/${product.slug}`)}`

  const navigate = useNavigate()
  const { addToCart } = useCart()
  const toast = useToast()

  const variants = product.variants ?? []
  const sizes = product.sizes ?? []
  const colors = product.colors ?? []
  const hasVariants = variants.length > 0

  // S'il n'y a qu'un seul choix, on le sélectionne d'office
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : null)
  const [color, setColor] = useState(colors.length === 1 ? colors[0] : null)
  const [qty, setQty] = useState(1)
  const [submitted, setSubmitted] = useState(false) // true après un clic sur "Ajouter" : affiche les erreurs

  // ----- Disponibilité des options -----
  const inStock = (predicate) => variants.some((v) => v.stock > 0 && predicate(v))
  const sizeHasStock = (s) => inStock((v) => v.size === s)
  const colorHasStock = (c) => inStock((v) => v.color === c)
  // "dim" : l'option existe, mais pas avec le choix déjà fait dans l'autre catégorie
  const sizeFitsColor = (s) => !color || inStock((v) => v.size === s && v.color === color)
  const colorFitsSize = (c) => !size || inStock((v) => v.color === c && v.size === size)

  function selectSize(value) {
    const next = size === value ? null : value // un 2e clic désélectionne
    setSize(next)
    // Si la couleur choisie n'existe pas dans cette taille, on la remet à zéro
    if (next && color && !inStock((v) => v.size === next && v.color === color)) setColor(null)
  }

  function selectColor(value) {
    const next = color === value ? null : value
    setColor(next)
    if (next && size && !inStock((v) => v.color === next && v.size === size)) setSize(null)
  }

  // ----- Variante choisie, stock et prix -----
  const needsSize = sizes.length > 0
  const needsColor = colors.length > 0
  const complete = (!needsSize || Boolean(size)) && (!needsColor || Boolean(color))

  const variant =
    hasVariants && complete
      ? variants.find((v) => (v.size ?? null) === (size ?? null) && (v.color ?? null) === (color ?? null))
      : null

  // null = pas encore de choix complet : on ne connaît pas le stock exact
  const selectedStock = !hasVariants ? product.stock : complete ? (variant?.stock ?? 0) : null
  const outOfStock = !product.in_stock || selectedStock === 0

  const maxQty = selectedStock === null ? MAX_QUANTITY_PER_LINE : Math.min(selectedStock, MAX_QUANTITY_PER_LINE)
  const quantity = Math.max(1, Math.min(qty, maxQty || 1)) // jamais plus que le stock

  const extra = variant?.additional_price ?? 0 // même calcul que OrderService (prix + supplément)
  const price = product.price + extra
  const oldPrice = product.is_on_sale ? product.old_price + extra : null

  const errors = submitted
    ? {
        size: needsSize && !size ? 'Veuillez choisir une taille.' : '',
        color: needsColor && !color ? 'Veuillez choisir une couleur.' : '',
      }
    : {}

  // ----- Actions -----
  function submit(buyNow) {
    setSubmitted(true)
    if ((needsSize && !size) || (needsColor && !color)) return

    addToCart(
      {
        product_id: product.id,
        slug: product.slug,
        name: product.name,
        image: product.main_image,
        price,
        size,
        color,
        stock: selectedStock ?? product.stock,
      },
      quantity,
    )

    if (buyNow) {
      navigate('/checkout')
    } else {
      toast.success(`« ${product.name} » ajouté au panier.`)
    }
  }

  // Galerie : image principale + images secondaires, sans doublon
  const images = [...new Set([product.main_image, ...(product.images ?? []).map((image) => image.url)].filter(Boolean))]

  // Étiquette de disponibilité
  let stockLabel = 'En stock'
  let stockClass = 'text-success'
  if (outOfStock) {
    stockLabel = 'Rupture de stock'
    stockClass = 'text-sale'
  } else if (selectedStock !== null && selectedStock <= LOW_STOCK_THRESHOLD) {
    stockLabel = `Plus que ${selectedStock} en stock`
    stockClass = 'text-warning'
  }

  return (
    <>
      {/* Fil d'Ariane */}
      <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-sand-700">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link to="/" className="hover:text-accent">Accueil</Link></li>
          <li aria-hidden="true">/</li>
          {product.category && (
            <>
              <li>
                <Link to={`/category/${product.category.slug}`} className="hover:text-accent">
                  {product.category.name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li className="font-medium text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* ===== Galerie ===== */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={images} alt={product.name}>
            {product.is_on_sale && (
              <span className="rounded bg-sale px-2 py-0.5 text-xs font-bold text-white">SALE</span>
            )}
            {product.is_new && (
              <span className="rounded bg-ink px-2 py-0.5 text-xs font-bold text-white">NEW</span>
            )}
          </ProductGallery>
        </div>

        {/* ===== Informations ===== */}
        <div>
          {product.category && (
            <p className="text-xs uppercase tracking-widest text-sand-500">{product.category.name}</p>
          )}
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-1 text-sm text-sand-500">Réf. {product.reference}</p>

          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-extrabold">{formatPrice(price)}</span>
            {oldPrice && (
              <>
                <span className="text-lg text-sand-500 line-through">{formatPrice(oldPrice)}</span>
                <span className="rounded bg-sale px-2 py-0.5 text-sm font-bold text-white">
                  -{product.discount_percent}%
                </span>
              </>
            )}
          </p>

          <p className={`mt-2 text-sm font-semibold ${stockClass}`} aria-live="polite">{stockLabel}</p>

          {product.description && (
            <p className="mt-5 whitespace-pre-line text-sand-700">{product.description}</p>
          )}

          {/* Taille */}
          {needsSize && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm font-bold uppercase tracking-widest">
                Taille{size && <span className="ml-2 font-normal normal-case tracking-normal text-sand-700">{size}</span>}
              </legend>
              <div className="flex flex-wrap gap-2">
                {sizes.map((value) => (
                  <button
                    key={value}
                    type="button"
                    disabled={!sizeHasStock(value)}
                    aria-pressed={size === value}
                    onClick={() => selectSize(value)}
                    className={chip(size === value, !sizeFitsColor(value))}
                  >
                    {value}
                  </button>
                ))}
              </div>
              {errors.size && <p role="alert" className="mt-2 text-sm text-sale">{errors.size}</p>}
            </fieldset>
          )}

          {/* Couleur */}
          {needsColor && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm font-bold uppercase tracking-widest">
                Couleur{color && <span className="ml-2 font-normal normal-case tracking-normal text-sand-700">{color}</span>}
              </legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((value) => (
                  <button
                    key={value}
                    type="button"
                    disabled={!colorHasStock(value)}
                    aria-pressed={color === value}
                    onClick={() => selectColor(value)}
                    className={chip(color === value, !colorFitsSize(value))}
                  >
                    <span className="size-4 rounded-full border border-sand-200" style={{ backgroundColor: getSwatch(value) }} />
                    {value}
                  </button>
                ))}
              </div>
              {errors.color && <p role="alert" className="mt-2 text-sm text-sale">{errors.color}</p>}
            </fieldset>
          )}

          {/* Quantité + achat */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <QuantitySelector value={quantity} onChange={setQty} max={maxQty} />

            <button
              type="button"
              onClick={() => submit(false)}
              disabled={outOfStock}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-sand-200 disabled:text-sand-500"
            >
              <ShoppingBag size={20} />
              {outOfStock ? 'Rupture de stock' : 'Ajouter au panier'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => submit(true)}
            disabled={outOfStock}
            className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full border border-ink px-6 font-semibold transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:border-sand-200 disabled:text-sand-500 disabled:hover:bg-transparent"
          >
            Acheter maintenant
          </button>

          {/* Réassurance */}
          <ul className="mt-8 space-y-4 rounded-xl border border-sand-200 bg-white p-5">
            <li className="flex items-start gap-3">
              <Truck size={22} className="mt-0.5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-semibold">Livraison partout au Maroc</p>
                <p className="text-xs text-sand-700">Gratuite dès {formatPrice(FREE_SHIPPING_THRESHOLD)} d'achat.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Banknote size={22} className="mt-0.5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-semibold">Paiement à la livraison</p>
                <p className="text-xs text-sand-700">Vous payez lors de la réception de votre commande.</p>
              </div>
            </li>
          </ul>
                    <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline transition hover:text-accent"
          >
            <Share2 size={18} /> Partager sur WhatsApp
          </a>
        </div>
      </div>
    </>
  )
}

export default ProductDetail