import { NavLink } from 'react-router-dom'
import { Boxes, ClipboardList, LayoutDashboard, LogOut, Package, Settings, Tag, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { SITE } from '../utils/constants'

const LINKS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Produits', to: '/admin/products', icon: Package },
  { label: 'Catégories', to: '/admin/categories', icon: Tag },
  { label: 'Commandes', to: '/admin/orders', icon: ClipboardList },
  { label: 'Inventaire', to: '/admin/inventory', icon: Boxes },
  { label: 'Paramètres', to: '/admin/settings', icon: Settings },
]

const linkClass = ({ isActive }) =>
  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
    isActive ? 'bg-white text-ink' : 'text-white/70 hover:bg-white/10 hover:text-white'
  }`

// open / onClose : utilisés uniquement sur mobile (sur desktop, la sidebar est toujours visible)
function AdminSidebar({ open, onClose }) {
  const { user, logout } = useAuth()

  return (
    <aside
      aria-label="Menu d'administration"
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink text-white transition-[transform,visibility] duration-300 lg:visible lg:translate-x-0 ${
        open ? 'visible translate-x-0' : 'invisible -translate-x-full'
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <p className="truncate font-display text-lg font-extrabold uppercase tracking-tight">{SITE.name}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le menu"
          className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-white/10 lg:hidden"
        >
          <X size={22} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {LINKS.map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to} className={linkClass}>
            <Icon size={20} className="shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-4">
        <p className="truncate text-sm font-medium">{user?.name}</p>
        <p className="truncate text-xs text-white/60">{user?.email}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={20} /> Se déconnecter
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar