import api from './api'

export const authService = {
  // Renvoie { token, token_type, user }
  login: (email, password) =>
    api.post('/admin/login', { email, password }).then((res) => res.data),

  logout: () => api.post('/admin/logout'),

  // Renvoie directement l'utilisateur
  me: () => api.get('/admin/me').then((res) => res.data.user),
}