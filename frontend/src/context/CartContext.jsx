import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { FREE_SHIPPING_THRESHOLD, MAX_QUANTITY_PER_LINE, SHIPPING_COST } from '../utils/constants'

export const CartContext = createContext(null)

const CART_KEY = 'cart_items'

const makeKey = (productId, size, color) => `${productId}|${size ?? ''}|${color ?? ''}`

// Lit le panier sauvegardé. Si les données sont absentes ou corrompues : panier vide.
function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY))

    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (item) =>
        item &&
        typeof item.key === 'string' &&
        Number.isInteger(item.product_id) &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        typeof item.price === 'number',
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  // Sauvegarde automatique à chaque changement
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {
      // Stockage plein ou bloqué (navigation privée) : le panier fonctionne quand même en mémoire
    }
  }, [items])

  // item : { product_id, slug, name, image, price, size, color, stock }
  // price = prix unitaire affiché (le vrai prix est recalculé par Laravel à la commande)
  const addToCart = useCallback((item, quantity = 1) => {
    const key = makeKey(item.product_id, item.size, item.color)
    const limit = Math.max(1, Math.min(item.stock ?? MAX_QUANTITY_PER_LINE, MAX_QUANTITY_PER_LINE))

    setItems((current) => {
      const existing = current.find((line) => line.key === key)

      if (existing) {
        return current.map((line) =>
          line.key === key
            ? { ...line, price: item.price, max_quantity: limit, quantity: Math.min(line.quantity + quantity, limit) }
            : line,
        )
      }

      return [
        ...current,
        {
          key,
          product_id: item.product_id,
          slug: item.slug,
          name: item.name,
          image: item.image ?? null,
          price: item.price,
          size: item.size ?? null,
          color: item.color ?? null,
          max_quantity: limit, // plafond : stock disponible, 10 maximum
          quantity: Math.min(quantity, limit),
        },
      ]
    })
  }, [])

  const removeFromCart = useCallback((key) => {
    setItems((current) => current.filter((line) => line.key !== key))
  }, [])

  // La quantité reste entre 1 et le plafond de la ligne
  const updateQuantity = useCallback((key, quantity) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key
          ? { ...line, quantity: Math.max(1, Math.min(quantity, line.max_quantity ?? MAX_QUANTITY_PER_LINE)) }
          : line,
      ),
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, line) => sum + line.quantity, 0)
    const subtotal = items.reduce((sum, line) => sum + line.price * line.quantity, 0)
    const shippingCost =
      items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST

    return {
      items,
      itemCount,
      subtotal,
      shippingCost,
      total: subtotal + shippingCost,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }
  }, [items, addToCart, removeFromCart, updateQuantity, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}