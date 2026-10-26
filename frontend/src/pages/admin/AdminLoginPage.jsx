import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'

function AdminLoginPage() {
  const { isAuthenticated, loading, login } = useAuth()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')

  // Déjà connecté (ou connexion réussie) : on part vers l'administration
  if (loading) return null
  if (isAuthenticated) return <Navigate to={redirectTo} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setFieldErrors({})
    setFormError('')

    try {
      await login(email, password)
      // Pas de redirection manuelle : isAuthenticated passe à true et <Navigate> ci-dessus s'en charge
    } catch (error) {
      const errors = getFieldErrors(error)
      setFieldErrors(errors)

      // Erreur sans champ (serveur éteint, trop de tentatives...) : bandeau général
      if (Object.keys(errors).length === 0) {
        setFormError(getErrorMessage(error))
      }
      setSubmitting(false)
    }
  }

  const inputClass = (hasError) =>
    `w-full rounded-lg border bg-white px-4 py-3 outline-none transition focus:border-ink ${
      hasError ? 'border-sale' : 'border-sand-200'
    }`

  return (
    <div className="flex min-h-screen items-center justify-center bg-sand-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Administration</h1>
        <p className="mt-1 text-sm text-sand-700">Connectez-vous pour gérer la boutique.</p>

        {formError && (
          <div role="alert" className="mt-5 rounded-lg bg-sale/10 px-4 py-3 text-sm text-sale">
            {formError}
          </div>
        )}

        {/* noValidate : les messages viennent de Laravel, pas du navigateur */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass(fieldErrors.email)}
            />
            {fieldErrors.email && <p className="mt-1 text-sm text-sale">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass(fieldErrors.password)} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-sand-500 hover:text-ink"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {fieldErrors.password && <p className="mt-1 text-sm text-sale">{fieldErrors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 size={18} className="animate-spin" />}
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AdminLoginPage