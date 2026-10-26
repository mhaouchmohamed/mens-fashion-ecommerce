import { useEffect, useState } from 'react'
import { Banknote } from 'lucide-react'
import { REGIONS } from '../utils/regions'
import { CHECKOUT_FIELDS, cleanPhone, validateCheckout } from '../utils/validation'

const INITIAL = {
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  city: '',
  region: '',
  address: '',
  note: '',
}

const inputClass = (hasError) =>
  `min-h-12 w-full rounded-lg border bg-white px-4 text-base outline-none transition focus:border-ink ${
    hasError ? 'border-sale' : 'border-sand-200'
  }`

// Place le curseur sur le premier champ en erreur
function focusFirstError(errors) {
  const first = CHECKOUT_FIELDS.find((name) => errors[name])
  if (first) document.getElementById(`field-${first}`)?.focus()
}

function Field({ name, label, optional, error, children }) {
  return (
    <div>
      <label htmlFor={`field-${name}`} className="mb-1 block text-sm font-medium">
        {label}
        {optional && <span className="ml-1 font-normal text-sand-500">(facultatif)</span>}
      </label>
      {children}
      {error && (
        <p id={`error-${name}`} role="alert" className="mt-1 text-sm text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

// onSubmit(values) est appelé seulement si la validation React réussit
// serverErrors : erreurs de Laravel { champ: 'message' } à afficher sous les champs
function CheckoutForm({ id = 'checkout-form', onSubmit, serverErrors }) {
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})

  // Nouvelles erreurs venant de Laravel : on les affiche et on place le curseur
  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors(serverErrors)
      focusFirstError(serverErrors)
    }
  }, [serverErrors])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))

    // Dès que l'utilisateur corrige un champ, son erreur disparaît
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    const found = validateCheckout(values)
    setErrors(found)

    if (Object.keys(found).length > 0) {
      focusFirstError(found)
      return
    }

    onSubmit({
      customer_name: values.customer_name.trim(),
      customer_phone: cleanPhone(values.customer_phone),
      customer_email: values.customer_email.trim() || undefined, // vide = non envoyé
      city: values.city.trim(),
      region: values.region,
      address: values.address.trim(),
      note: values.note.trim() || undefined,
    })
  }

  // Attributs communs à chaque champ (accessibilité : l'erreur est liée au champ)
  const common = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `error-${name}` : undefined,
    className: inputClass(errors[name]),
  })

  return (
    // noValidate : les messages viennent de notre validation, pas du navigateur
    <form id={id} onSubmit={handleSubmit} noValidate className="space-y-8">
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold">Vos informations</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="customer_name" label="Nom complet" error={errors.customer_name}>
            <input {...common('customer_name')} type="text" autoComplete="name" placeholder="Youssef El Amrani" />
          </Field>

          <Field name="customer_phone" label="Téléphone" error={errors.customer_phone}>
            <input
              {...common('customer_phone')}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="06 12 34 56 78"
            />
          </Field>
        </div>

        <Field name="customer_email" label="Email" optional error={errors.customer_email}>
          <input
            {...common('customer_email')}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
          />
        </Field>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold">Adresse de livraison</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="city" label="Ville" error={errors.city}>
            <input {...common('city')} type="text" autoComplete="address-level2" placeholder="Rabat" />
          </Field>

          <Field name="region" label="Région" error={errors.region}>
            <select {...common('region')} autoComplete="address-level1">
              <option value="">Choisir une région</option>
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field name="address" label="Adresse complète" error={errors.address}>
          <textarea
            {...common('address')}
            rows={3}
            autoComplete="street-address"
            placeholder="N° de rue, immeuble, appartement, quartier..."
            className={`${inputClass(errors.address)} py-3`}
          />
        </Field>

        <Field name="note" label="Note de commande" optional error={errors.note}>
          <textarea
            {...common('note')}
            rows={2}
            placeholder="Ex. : appeler avant la livraison"
            className={`${inputClass(errors.note)} py-3`}
          />
        </Field>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold">Mode de paiement</h2>
        <div className="mt-4 flex items-start gap-3 rounded-xl border-2 border-ink bg-white p-4">
          <Banknote size={24} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <p className="font-semibold">Paiement à la livraison (COD)</p>
            <p className="mt-1 text-sm text-sand-700">Vous payez lors de la réception de votre commande.</p>
          </div>
        </div>
      </section>
    </form>
  )
}

export default CheckoutForm