// Même nettoyage que le backend : "06 12-34.56.78" devient "0612345678"
export const cleanPhone = (value) => value.replace(/[\s.\-()]/g, '')

// Même règle que StoreOrderRequest : 06/07/05 + 8 chiffres, ou +212 / 00212
const PHONE_REGEX = /^(?:\+212|00212|0)[5-7]\d{8}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Ordre d'affichage : sert à placer le curseur sur le premier champ en erreur
export const CHECKOUT_FIELDS = ['customer_name', 'customer_phone', 'customer_email', 'city', 'region', 'address', 'note']

// Renvoie { champ: 'message' } (objet vide = tout est valide)
export function validateCheckout(values) {
  const errors = {}
  const name = values.customer_name.trim()
  const phone = cleanPhone(values.customer_phone)
  const email = values.customer_email.trim()
  const address = values.address.trim()

  if (!name) errors.customer_name = 'Veuillez saisir votre nom complet.'
  else if (name.length < 3) errors.customer_name = 'Le nom est trop court.'

  if (!phone) errors.customer_phone = 'Veuillez saisir votre numéro de téléphone.'
  else if (!PHONE_REGEX.test(phone)) errors.customer_phone = 'Numéro invalide. Exemple : 06 12 34 56 78.'

  if (email && !EMAIL_REGEX.test(email)) errors.customer_email = 'Adresse email invalide.'

  if (!values.city.trim()) errors.city = 'Veuillez saisir votre ville.'
  if (!values.region) errors.region = 'Veuillez choisir votre région.'

  if (!address) errors.address = 'Veuillez saisir votre adresse complète.'
  else if (address.length < 10) errors.address = 'Veuillez saisir une adresse plus précise.'

  if (values.note.length > 500) errors.note = 'La note ne doit pas dépasser 500 caractères.'

  return errors
}