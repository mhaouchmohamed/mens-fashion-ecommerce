import { useEffect } from 'react'

// Ajoute des données structurées (schema.org) dans <head> : Google peut afficher prix et stock.
// Le contenu passe par JSON.stringify et textContent : aucune injection de HTML possible.
export function useJsonLd(data) {
  useEffect(() => {
    if (!data) return undefined

    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(data)
    document.head.appendChild(script)

    return () => script.remove()
  }, [data])
}