import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import ErrorState from '../../components/ErrorState'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'
import { formatPrice } from '../../utils/format'

const inputClass = (hasError) =>
  `min-h-12 w-full rounded-lg border bg-white px-4 text-base outline-none transition focus:border-ink ${
    hasError ? 'border-sale' : 'border-sand-200'
  }`

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-sand-200 bg-white p-4 sm:p-6">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-sand-700">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Info({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:gap-4">
      <dt className="w-56 shrink-0 text-sm text-sand-700">{label}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  )
}

const EMPTY = { current_password: '', password: '', password_confirmation: '' }

function AdminSettingsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const settings = useApi(() => adminService.settings(), [])

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  usePageTitle('Paramètres')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const found = {}
    if (!form.current_password) found.current_password = 'Veuillez saisir votre mot de passe actuel.'
    if (form.password.length < 8) found.password = 'Le mot de passe doit contenir au moins 8 caractères.'
    else if (form.password === form.current_password) found.password = "Le nouveau mot de passe doit être différent de l'actuel."
    if (form.password !== form.password_confirmation) found.password_confirmation = 'La confirmation ne correspond pas.'

    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)

    try {
      await adminService.changePassword(form)
      toast.success('Mot de passe modifié.')
      setForm(EMPTY)
    } catch (error) {
      const fields = getFieldErrors(error)

      if (Object.keys(fields).length > 0) {
        // Laravel renvoie la confirmation sous la clé "password"
        setErrors({ ...fields, password_confirmation: undefined })
      } else {
        toast.error(getErrorMessage(error))
      }
    } finally {
      setSaving(false)
    }
  }

  const config = settings.data

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Paramètres</h1>

      <div className="space-y-6">
        <Card title="Mon compte">
          <dl className="divide-y divide-sand-200">
            <Info label="Nom">{user?.name}</Info>
            <Info label="Email">{user?.email}</Info>
            <Info label="Rôle">Administrateur</Info>
          </dl>
        </Card>

        <Card
          title="Livraison et stock"
          subtitle="Valeurs lues dans le fichier backend/config/shop.php. Si tu les modifies, mets aussi à jour utils/constants.js dans React."
        >
          {settings.error ? (
            <ErrorState message={getErrorMessage(settings.error)} onRetry={settings.reload} />
          ) : settings.loading ? (
            <div className="h-24 animate-pulse rounded-lg bg-sand-100" aria-hidden="true" />
          ) : (
            <dl className="divide-y divide-sand-200">
              <Info label="Frais de livraison">{formatPrice(config.shipping_cost)}</Info>
              <Info label="Livraison gratuite dès">
                {config.free_shipping_threshold === null ? 'Désactivée' : formatPrice(config.free_shipping_threshold)}
              </Info>
              <Info label="Seuil de stock faible">{config.low_stock_threshold} articles ou moins</Info>
              <Info label="Devise">{config.currency}</Info>
              <Info label="Paiement">Paiement à la livraison (COD) uniquement</Info>
            </dl>
          )}
        </Card>

        <Card title="Changer le mot de passe" subtitle="Les autres appareils connectés seront déconnectés.">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="current_password" className="mb-1 block text-sm font-medium">Mot de passe actuel</label>
              <input id="current_password" name="current_password" type="password" autoComplete="current-password" value={form.current_password} onChange={handleChange} aria-invalid={Boolean(errors.current_password)} className={inputClass(errors.current_password)} />
              {errors.current_password && <p role="alert" className="mt-1 text-sm text-sale">{errors.current_password}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium">Nouveau mot de passe</label>
              <input id="password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} aria-invalid={Boolean(errors.password)} className={inputClass(errors.password)} />
              {errors.password ? (
                <p role="alert" className="mt-1 text-sm text-sale">{errors.password}</p>
              ) : (
                <p className="mt-1 text-xs text-sand-500">8 caractères minimum.</p>
              )}
            </div>

            <div>
              <label htmlFor="password_confirmation" className="mb-1 block text-sm font-medium">Confirmer le nouveau mot de passe</label>
              <input id="password_confirmation" name="password_confirmation" type="password" autoComplete="new-password" value={form.password_confirmation} onChange={handleChange} aria-invalid={Boolean(errors.password_confirmation)} className={inputClass(errors.password_confirmation)} />
              {errors.password_confirmation && <p role="alert" className="mt-1 text-sm text-sale">{errors.password_confirmation}</p>}
            </div>

            <button type="submit" disabled={saving} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60">
              {saving && <Loader2 size={18} className="animate-spin" />}
              {saving ? 'Enregistrement...' : 'Modifier le mot de passe'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default AdminSettingsPage