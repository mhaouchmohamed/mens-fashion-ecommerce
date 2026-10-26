import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// React Router ne remonte pas la page tout seul : sans ce composant, cliquer sur un produit
// depuis le bas d'une liste t'amènerait au milieu de la page produit.
// Seul le chemin compte (pathname) : changer un filtre (?size=M) ne remonte pas la page.
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export default ScrollToTop