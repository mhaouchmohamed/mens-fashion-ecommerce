import api from './api'

// Les envois d'images peuvent être longs : délai de 60 s au lieu de 15 s
const UPLOAD = { timeout: 60000 }

export const adminService = {
  // { stats, sales, daily, top_products, low_stock, recent_orders }
  dashboard: () => api.get('/admin/dashboard').then((res) => res.data.data),

  // ----- Catégories (toutes, actives ou non) -----
  categories: () => api.get('/admin/categories').then((res) => res.data.data),

  // ----- Produits -----
  // Liste paginée : { data, meta, links }. params : q, category, status, page, per_page
  products: (params = {}) => api.get('/admin/products', { params }).then((res) => res.data),

  // Un produit avec images et variantes (même inactif)
  product: (id) => api.get(`/admin/products/${id}`).then((res) => res.data.data),

  // formData : objet FormData (images incluses). Ne PAS définir Content-Type : Axios s'en charge.
  createProduct: (formData) =>
    api.post('/admin/products', formData, UPLOAD).then((res) => res.data.data),

  // PHP ne lit pas un vrai PUT multipart : on envoie un POST avec _method=PUT (étape 10.9)
  updateProduct: (id, formData) => {
    formData.append('_method', 'PUT')
    return api.post(`/admin/products/${id}`, formData, UPLOAD).then((res) => res.data.data)
  },

  deleteProduct: (id) => api.delete(`/admin/products/${id}`),

    // ----- Commandes -----
  // { data, meta, summary } : summary = nombre de commandes par statut (onglets)
  orders: (params = {}) => api.get('/admin/orders', { params }).then((res) => res.data),

  order: (id) => api.get(`/admin/orders/${id}`).then((res) => res.data.data),

  updateOrderStatus: (id, status) =>
    api.patch(`/admin/orders/${id}/status`, { status }).then((res) => res.data.data),

  // ----- Inventaire -----
  // { data, meta, summary }
  inventory: (params = {}) => api.get('/admin/inventory', { params }).then((res) => res.data),

  // Les deux renvoient le produit complet (stock total recalculé inclus)
  setProductStock: (id, stock) =>
    api.patch(`/admin/inventory/products/${id}`, { stock }).then((res) => res.data.data),

  setVariantStock: (id, stock) =>
    api.patch(`/admin/inventory/variants/${id}`, { stock }).then((res) => res.data.data),

  // ----- Catégories -----
  createCategory: (formData) =>
    api.post('/admin/categories', formData, UPLOAD).then((res) => res.data.data),

  updateCategory: (id, formData) => {
    formData.append('_method', 'PUT')
    return api.post(`/admin/categories/${id}`, formData, UPLOAD).then((res) => res.data.data)
  },

  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),

  // ----- Paramètres -----
  settings: () => api.get('/admin/settings').then((res) => res.data.data),

  // payload : { current_password, password, password_confirmation }
  changePassword: (payload) => api.put('/admin/password', payload).then((res) => res.data),

  deleteProductImage: (productId, imageId) =>
    api.delete(`/admin/products/${productId}/images/${imageId}`),
}