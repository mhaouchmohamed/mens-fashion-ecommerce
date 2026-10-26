import EmptyState from './EmptyState'
import ProductCard from './ProductCard'
import ProductCardSkeleton from './ProductCardSkeleton'

// Par défaut : 2 colonnes sur mobile, 3 sur tablette, 4 sur desktop
const DEFAULT_GRID = 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6'

function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  emptyTitle = 'Aucun produit trouvé.',
  emptyMessage,
  emptyAction, // bouton facultatif affiché dans l'état vide
  className = DEFAULT_GRID,
}) {
  if (loading) {
    return (
      <div className={className}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <EmptyState title={emptyTitle} message={emptyMessage}>
        {emptyAction}
      </EmptyState>
    )
  }

  return (
    <div className={className}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

export default ProductGrid