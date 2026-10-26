import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AdminNavbar from '../components/AdminNavbar'
import AdminSidebar from '../components/AdminSidebar'

function AdminLayout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Fermer le drawer à chaque changement de page
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Échap + blocage du défilement quand le drawer est ouvert
  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKey = (event) => event.key === 'Escape' && setMenuOpen(false)
    const handleResize = () => window.innerWidth >= 1024 && setMenuOpen(false)

    window.addEventListener('keydown', handleKey)
    window.addEventListener('resize', handleResize)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('resize', handleResize)
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="min-h-screen bg-sand-100/50">
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Fond sombre derrière le drawer (mobile) */}
      {menuOpen && <div onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-ink/50 lg:hidden" />}

      <div className="lg:pl-64">
        <AdminNavbar onMenuClick={() => setMenuOpen(true)} />
          <main className="mx-auto max-w-[100rem] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout