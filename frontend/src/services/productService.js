import api from './api'

export const productService = {
  // Liste paginée avec filtres : { data: [...], meta: {...}, links: {...} }
  // params : q, category, min_price, max_price, size, color, in_stock, on_sale, sort, page, per_page
  list: (params = {}) => api.get('/products', { params }).then((res) => res.data),

  // Produits populaires (homepage) : { data: [...] }
  featured: () => api.get('/products/featured').then((res) => res.data),

    // Tailles, couleurs et fourchette de prix disponibles : { sizes, colors, price: { min, max } }
  // category (facultatif) : limite aux produits d'une catégorie
  filters: (category) =>
    api.get('/products/filters', { params: { category } }).then((res) => res.data.data),

  // Recherche : { data: [...], meta: {...} }
  search: (q, params = {}) =>
    api.get('/products/search', { params: { q, ...params } }).then((res) => res.data),

  // Produits d'une catégorie : { data: [...], meta: {...}, category: {...} }
  byCategory: (slug, params = {}) =>
    api.get(`/products/category/${encodeURIComponent(slug)}`, { params }).then((res) => res.data),

  // Un produit (avec images et variantes) : renvoie directement l'objet produit
  get: (slug) => api.get(`/products/${encodeURIComponent(slug)}`).then((res) => res.data.data),
}