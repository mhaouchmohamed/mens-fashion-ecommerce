// Libellés et couleurs des statuts de commande (dashboard, liste et détail des commandes)
export const ORDER_STATUS = {
  pending: { label: 'En attente', className: 'bg-warning/15 text-warning' },
  confirmed: { label: 'Confirmée', className: 'bg-blue-100 text-blue-700' },
  preparing: { label: 'En préparation', className: 'bg-violet-100 text-violet-700' },
  shipped: { label: 'Expédiée', className: 'bg-sky-100 text-sky-700' },
  delivered: { label: 'Livrée', className: 'bg-success/15 text-success' },
  cancelled: { label: 'Annulée', className: 'bg-sale/10 text-sale' },
}