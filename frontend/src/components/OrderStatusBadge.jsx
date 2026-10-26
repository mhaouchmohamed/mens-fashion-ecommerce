import { ORDER_STATUS } from '../utils/orderStatus'

function OrderStatusBadge({ status }) {
  const config = ORDER_STATUS[status] ?? { label: status, className: 'bg-sand-100 text-sand-700' }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  )
}

export default OrderStatusBadge