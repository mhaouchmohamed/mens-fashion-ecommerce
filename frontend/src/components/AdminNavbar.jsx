import { Link } from 'react-router-dom'
import { Menu, Store } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function AdminNavbar({ onMenuClick }) {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-sand-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
          className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-sand-100 lg:hidden"
        >
          <Menu size={22} />
        </button>
        <p className="font-display font-bold">Administration</p>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Voir la boutique"
          className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium transition hover:bg-sand-100"
        >
          <Store size={20} />
          <span className="hidden sm:inline">Voir la boutique</span>
        </Link>

        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-bold uppercase text-white"
        >
          {user?.name?.[0] ?? 'A'}
        </span>
      </div>
    </header>
  )
}

export default AdminNavbar