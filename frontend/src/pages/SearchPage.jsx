import { useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ProductListing from '../components/ProductListing'
import SearchBar from '../components/SearchBar'
import { productService } from '../services/productService'

function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = (searchParams.get('q') ?? '').trim().slice(0, 100) // Laravel : 2 à 100 caractères
  const valid = q.length >= 2

  return (
    <div className="container-page py-8 sm:py-12">
      <PageHeader
        title={valid ? `Résultats pour « ${q} »` : 'Recherche'}
        description="Recherchez par nom, référence ou catégorie."
      />

      {/* key={q} : le champ reprend la valeur de l'URL quand la recherche change */}
      <div className="mb-8 max-w-xl">
        <SearchBar key={q} />
      </div>

      {valid ? (
        <ProductListing
          key={q}
          fetchProducts={(params) => productService.search(q, params)}
          scopeKey={q}
          emptyTitle="Aucun produit trouvé."
          emptyMessage="Vérifiez l'orthographe ou essayez d'autres mots, par exemple « jacket noir » ou « sneakers »."
        />
      ) : (
        <EmptyState
          title="Que cherchez-vous ?"
          message="Saisissez au moins 2 caractères : un nom de produit, une référence ou une catégorie."
        />
      )}
    </div>
  )
}

export default SearchPage