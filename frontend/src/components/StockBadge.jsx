const STATUS = {
  in_stock: { label: 'En stock', className: 'bg-success/15 text-success' },
  low_stock: { label: 'Stock faible', className: 'bg-warning/15 text-warning' },
  out_of_stock: { label: 'Rupture', className: 'bg-sale/10 text-sale' },
}

function StockBadge({ status }) {
  const config = STATUS[status] ?? STATUS.in_stock

  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  )
}

export default StockBadge