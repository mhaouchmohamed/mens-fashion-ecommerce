import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Search, ShoppingBag, User, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { NAV_LINKS, SITE } from '../utils/constants'
import SearchBar from './SearchBar'

const iconButton =
  'relative flex size-11 items-center justify-center rounded-full transition hover:bg-sand-100'

function Navbar() {
  const { itemCount } = useCart()
  const { isAuthenticated } = useAuth()
  const { pathname } = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // Fermer menu et recherche à chaque changement de page
  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  // Touche Échap : ferme tout
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Bloquer le défilement de la page quand le menu mobile est ouvert
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const adminPath = isAuthenticated ? '/admin/dashboard' : '/admin/login'

  const desktopLinkClass = ({ isActive }) =>
    `text-sm font-medium transition hover:text-accent ${isActive ? 'text-accent' : 'text-ink'}`

  const mobileLinkClass = ({ isActive }) =>
    `block border-b border-sand-200 py-4 font-display text-lg font-semibold ${
      isActive ? 'text-accent' : 'text-ink'
    }`

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-sand-200 bg-paper/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          {/* Gauche : hamburger (mobile) + logo */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false)
                setMenuOpen((open) => !open)
              }}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              className="relative -ml-2 flex size-11 items-center justify-center lg:hidden"
            >
              {/* 3 barres qui se transforment en X */}
              <span className={`absolute h-0.5 w-6 rounded bg-ink transition-all duration-300 ${menuOpen ? 'rotate-45' : '-translate-y-2'}`} />
              <span className={`absolute h-0.5 w-6 rounded bg-ink transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`absolute h-0.5 w-6 rounded bg-ink transition-all duration-300 ${menuOpen ? '-rotate-45' : 'translate-y-2'}`} />
            </button>

            <Link to="/" className="font-display text-xl font-extrabold uppercase tracking-tight">
              {SITE.name}
            </Link>
          </div>

          {/* Centre : liens (desktop) */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-6 lg:flex xl:gap-8">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Droite : recherche, admin, panier */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                setSearchOpen((open) => !open)
              }}
              aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher'}
              aria-expanded={searchOpen}
              className={iconButton}
            >
              {searchOpen ? <X size={22} /> : <Search size={22} />}
            </button>

            <Link to={adminPath} aria-label="Espace administrateur" className={`${iconButton} hidden lg:flex`}>
              <User size={22} />
            </Link>

            <Link
              to="/cart"
              aria-label={`Panier, ${itemCount} article${itemCount > 1 ? 's' : ''}`}
              className={`${iconButton} -mr-2 lg:mr-0`}
            >
              <ShoppingBag size={22} />
              {itemCount > 0 && (
                <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Panneau de recherche */}
        {searchOpen && (
          <div className="border-t border-sand-200 bg-paper">
            <div className="container-page py-3">
              <SearchBar autoFocus onSearch={() => setSearchOpen(false)} />
            </div>
          </div>
        )}
      </header>

      {/* Menu mobile : démarre sous la navbar (top-16) pour que le bouton X reste visible.
          Fermé : "invisible" (avec délai) retire les liens du clavier et des lecteurs d'écran. */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-x-0 bottom-0 top-16 z-30 lg:hidden ${
          menuOpen ? 'visible' : 'invisible transition-[visibility] delay-300'
        }`}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${menuOpen ? 'opacity-100' : 'opacity-0'}`}
        />

        <nav
          aria-label="Menu mobile"
          className={`absolute left-0 top-0 flex h-full w-4/5 max-w-sm flex-col overflow-y-auto bg-paper px-6 py-4 shadow-xl transition-transform duration-300 ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={mobileLinkClass}>
              {link.label}
            </NavLink>
          ))}

          <div className="mt-auto pt-8">
            <p className="text-sm text-sand-700">Livraison partout au Maroc</p>
            <p className="text-sm text-sand-700">Paiement à la livraison</p>
            <Link to={adminPath} className="mt-4 inline-block text-sm font-medium text-sand-500 hover:text-ink">
              Espace administrateur
            </Link>
          </div>
        </nav>
      </div>
    </>
  )
}

export default Navbar