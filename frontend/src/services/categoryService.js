import api from './api'

export const categoryService = {
  // Renvoie directement le tableau de catégories
  list: () => api.get('/categories').then((res) => res.data.data),

  // Renvoie directement la catégorie
  get: (slug) => api.get(`/categories/${encodeURIComponent(slug)}`).then((res) => res.data.data),
}