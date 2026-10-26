import { Link } from 'react-router-dom'

const TONES = {
  default: 'bg-sand-100 text-ink',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-sale/10 text-sale',
  accent: 'bg-accent/10 text-accent',
}

// to : si fourni, la carte devient un lien
function StatCard({ icon: Icon, label, value, hint, tone = 'default', to }) {
  const base = 'flex items-center gap-3 rounded-xl border border-sand-200 bg-white p-4 sm:gap-4 sm:p-5'

  const content = (
    <>
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-sand-700">{label}</p>
        <p className="truncate font-display text-xl font-extrabold sm:text-2xl">{value}</p>
        {hint && <p className="truncate text-xs text-sand-500">{hint}</p>}
      </div>
    </>
  )

  if (to) {
    return (
      <Link to={to} className={`${base} transition hover:border-ink`}>
        {content}
      </Link>
    )
  }

  return <div className={base}>{content}</div>
}

export default StatCard