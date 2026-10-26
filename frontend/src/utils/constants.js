// ----- Informations de la boutique (à remplacer par les vraies) -----
export const SITE = {
  name: 'Ma Boutique',
  tagline: 'Style. Confort. Confiance.',
  whatsapp: '212600000000', // format international, sans + ni espaces
  phone: '+212 6 00 00 00 00',
  email: 'contact@maboutique.ma',
  instagram: 'https://instagram.com/maboutique',
  facebook: 'https://facebook.com/maboutique',
  description:
  'Boutique en ligne de vêtements et de chaussures au Maroc : pantalons, jackets, sweatshirts et sneakers. Livraison partout au Maroc, paiement à la livraison.',
}

// ----- Navigation principale (navbar + menu mobile + footer) -----
export const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Pantalons', to: '/category/pantalons' },
  { label: 'Jackets', to: '/category/jackets' },
  { label: 'Sweatshirts', to: '/category/sweatshirts' },
  { label: 'Chaussures', to: '/category/chaussures' },
  { label: 'Tous les produits', to: '/products', end: true },
]

export const INFO_LINKS = [
  { label: 'À propos', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Livraison', to: '/delivery' },
  { label: 'Paiement à la livraison', to: '/cash-on-delivery' },
  { label: 'Conditions générales', to: '/terms' },
  { label: 'Politique de confidentialité', to: '/privacy' },
]

// ----- Panier et livraison -----
// ATTENTION : ces valeurs servent UNIQUEMENT à l'affichage du panier.
// Le total officiel est toujours recalculé par Laravel (config/shop.php).
// Garde ces nombres identiques à ceux du backend.
export const SHIPPING_COST = 30
export const FREE_SHIPPING_THRESHOLD = 1000
export const MAX_QUANTITY_PER_LINE = 10 // même limite que StoreOrderRequest

// Seuil d'affichage "Stock faible". Garde la même valeur que config/shop.php (low_stock_threshold).
export const LOW_STOCK_THRESHOLD = 5

// Image du Hero : place ta photo dans frontend/public/hero.jpg
export const HERO_IMAGE = '/hero.jpg'

// Clé sessionStorage : dernière commande créée (lue par la page de confirmation)
export const LAST_ORDER_KEY = 'last_order'