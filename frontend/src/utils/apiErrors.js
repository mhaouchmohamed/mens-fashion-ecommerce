// Message général à afficher (toast, bandeau d'erreur...)
export function getErrorMessage(error) {
  return error?.userMessage || 'Une erreur est survenue.'
}

// Laravel renvoie { email: ['msg1', 'msg2'] } : on garde le premier message de chaque champ
// => { email: 'msg1' }, prêt à afficher sous chaque champ du formulaire
export function getFieldErrors(error) {
  const errors = error?.validationErrors || {}

  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [
      field,
      Array.isArray(messages) ? messages[0] : messages,
    ]),
  )
}