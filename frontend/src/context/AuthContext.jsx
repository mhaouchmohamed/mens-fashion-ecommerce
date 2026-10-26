import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { AUTH_EXPIRED_EVENT, TOKEN_KEY } from '../services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // loading = true tant qu'on vérifie un token existant auprès de Laravel
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  // Au chargement de la page : si un token existe, on vérifie qu'il est encore valide
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return

    authService
      .me()
      .then(setUser)
      .catch(() => setUser(null)) // sur 401, l'intercepteur a déjà supprimé le token
      .finally(() => setLoading(false))
  }, [])

  // L'intercepteur Axios prévient ici quand le token est refusé (expiré, supprimé...)
  useEffect(() => {
    const handleExpired = () => setUser(null)
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password)
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // Token déjà invalide ou serveur injoignable : on déconnecte quand même côté React
    }
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), loading, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}