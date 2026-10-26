import { Link, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import ProductListing from '../components/ProductListing'
import { useApi } from '../hooks/useApi'
import { categoryService } from '../services/categoryService'
import { productService } from '../services/productService'
import { getErrorMessage } from '../utils/apiErrors'

function CategoryPage() {
  const { slug } = useParams() // ex. "pantalons" pour /category/pantalons
  const category = useApi(() => categoryService.get(slug), [slug])

  const notFound = category.error?.response?.status === 404

  return (
    <div className="container-page py-8 sm:py-12">
      {category.loading ? (
        <div className="mb-10 space-y-3" aria-hidden="true">
          <div className="h-9 w-48 animate-pulse rounded bg-sand-100" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-sand-100" />
        </div>
      ) : notFound ? (
        <EmptyState title="Catégorie introuvable." message="Cette catégorie n'existe pas ou n'est plus disponible.">
          <Link to="/products" className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
            Voir tous les produits
          </Link>
        </EmptyState>
      ) : category.error ? (
        <ErrorState message={getErrorMessage(category.error)} onRetry={category.reload} />
      ) : (
        <>
          <PageHeader title={category.data.name} description={category.data.description} />
          {/* key={slug} : repart de zéro (filtres, tiroir) quand on change de catégorie */}
          <ProductListing
            key={slug}
            fetchProducts={(params) => productService.byCategory(slug, params)}
            scopeKey={slug}
            facetCategory={slug}
            emptyTitle="Aucun produit dans cette catégorie."
            emptyMessage="Revenez bientôt, de nouveaux articles arrivent régulièrement."
          />
        </>
      )}
    </div>
  )
}

export default CategoryPage