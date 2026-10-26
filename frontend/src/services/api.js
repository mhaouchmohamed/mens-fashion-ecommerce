import axios from 'axios'

export const TOKEN_KEY = 'admin_token'
export const AUTH_EXPIRED_EVENT = 'auth:expired'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000, // 15 secondes maximum par requête
  headers: { Accept: 'application/json' },
})

// ----- Avant chaque requête : ajouter le token admin -----
// Le token n'est envoyé que vers les routes /admin, jamais vers les routes publiques.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)

  if (token && config.url?.startsWith('/admin')) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// ----- Après chaque réponse : transformer les erreurs en messages lisibles -----
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    const url = error.config?.url ?? ''

    if (!error.response) {
      // Pas de réponse : serveur éteint, réseau coupé ou délai dépassé
      error.userMessage =
        error.code === 'ECONNABORTED'
          ? 'Le serveur met trop de temps à répondre. Veuillez réessayer.'
          : 'Impossible de contacter le serveur. Veuillez réessayer.'
    } else if (status === 422) {
      // Erreurs de validation Laravel : { message, errors: { champ: ['message'] } }
      error.validationErrors = data?.errors ?? {}
      error.userMessage = data?.message || 'Les données saisies sont invalides.'
    } else if (status === 401) {
      error.userMessage = 'Session expirée. Veuillez vous reconnecter.'

      // Token refusé sur une route admin : on déconnecte proprement
      if (url.startsWith('/admin') && url !== '/admin/login') {
        localStorage.removeItem(TOKEN_KEY)
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
      }
    } else if (status === 403) {
      error.userMessage = data?.message || 'Accès refusé.'
    } else if (status === 404) {
      error.userMessage = 'Ressource introuvable.'
    } else if (status === 429) {
      error.userMessage = 'Trop de requêtes. Veuillez patienter un instant.'
    } else {
      error.userMessage = 'Une erreur est survenue sur le serveur. Veuillez réessayer.'
    }

    return Promise.reject(error)
  },
)

export default api