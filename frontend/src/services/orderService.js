import api from './api'

export const orderService = {
  // payload : { customer_name, customer_phone, ..., items: [{ product_id, quantity, size, color }] }
  // Renvoie directement la commande créée (avec order_number et total calculé par Laravel)
  create: (payload) => api.post('/orders', payload).then((res) => res.data.data),
}