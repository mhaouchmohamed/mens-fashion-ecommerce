// data : [{ label: '20/10', value: 1497 }, ...]  |  formatValue : formate la valeur de l'info-bulle
function BarChart({ data, formatValue = String, barClass = 'bg-ink', ariaLabel }) {
  const max = Math.max(0, ...data.map((item) => item.value))
  const last = data.length - 1

  // Info-bulle alignée à gauche / droite sur les bords pour ne pas sortir de l'écran
  const tooltipPosition = (index) =>
    index < 2 ? 'left-0' : index > last - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2'

  return (
    <div role="img" aria-label={ariaLabel}>
      <div className="flex h-48 items-end gap-1 sm:gap-2">
        {data.map((item, index) => {
          const height = max > 0 ? (item.value / max) * 100 : 0

          return (
            <div key={item.label} className="group relative flex h-full flex-1 items-end">
              <div
                className={`w-full rounded-t transition-all duration-500 group-hover:bg-accent ${barClass}`}
                style={{ height: item.value > 0 ? `${Math.max(height, 3)}%` : '2px' }}
              />
              <div
                className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded bg-ink px-2 py-1 text-xs text-white group-hover:block ${tooltipPosition(index)}`}
              >
                {item.label} : {formatValue(item.value)}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex gap-1 sm:gap-2">
        {data.map((item, index) => (
          <span
            key={item.label}
            className={`flex-1 text-center text-[10px] text-sand-500 sm:text-xs ${
              index % 2 === 0 ? '' : 'invisible sm:visible'
            }`}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export default BarChart