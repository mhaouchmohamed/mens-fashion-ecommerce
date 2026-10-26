import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

// Titre de section, avec un lien facultatif à droite ("Voir tout")
function SectionHeader({ title, subtitle, to, linkLabel }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-sand-700 sm:text-base">{subtitle}</p>}
      </div>

      {to && (
        <Link
          to={to}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold transition hover:text-accent"
        >
          {linkLabel} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}

export default SectionHeader