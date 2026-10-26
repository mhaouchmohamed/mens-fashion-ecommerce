import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

// Enveloppe les routes admin : sans connexion, redirection vers /admin/login
function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sand-500">
        Chargement...
      </div>
    )
  }

  if (!isAuthenticated) {
    // On mémorise la page demandée pour y revenir après la connexion
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export default ProtectedRoute