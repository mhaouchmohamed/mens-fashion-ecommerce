import { Link, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import ProductDetail from '../components/ProductDetail'
import { useApi } from '../hooks/useApi'

import { productService } from '../services/productService'
import { getErrorMessage } from '../utils/apiErrors'
import { useMemo } from 'react'
import { useJsonLd } from '../hooks/useJsonLd'
import { useSeo } from '../hooks/useSeo'

function ProductDetailPage() {
  const { slug } = useParams()
  const product = useApi(() => productService.get(slug), [slug])

    const notFound = product.error?.response?.status === 404

  useSeo({
    title: product.data?.name,
    description: product.data?.description,
    image: product.data?.main_image,
    type: 'product',
    noindex: notFound, // un produit introuvable ne doit pas être indexé
  })

  const jsonLd = useMemo(() => {
    const p = product.data
    if (!p) return null

    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      description: p.description || undefined,
      sku: p.reference,
      category: p.category?.name,
      image: [p.main_image, ...(p.images ?? []).map((image) => image.url)].filter(Boolean),
      offers: {
        '@type': 'Offer',
        url: `${window.location.origin}/product/${p.slug}`,
        priceCurrency: 'MAD',
        price: p.price,
        availability: p.in_stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
      },
    }
  }, [product.data])

  useJsonLd(jsonLd)

  return (
    <div className="container-page py-6 sm:py-10">
      {product.loading ? (
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12" aria-hidden="true">
          <div className="aspect-[4/5] animate-pulse rounded-xl bg-sand-100" />
          <div className="space-y-4">
            <div className="h-3 w-24 animate-pulse rounded bg-sand-100" />
            <div className="h-10 w-4/5 animate-pulse rounded bg-sand-100" />
            <div className="h-8 w-40 animate-pulse rounded bg-sand-100" />
            <div className="h-24 animate-pulse rounded bg-sand-100" />
            <div className="h-12 animate-pulse rounded-full bg-sand-100" />
          </div>
        </div>
      ) : notFound ? (
        <EmptyState title="Produit introuvable." message="Ce produit n'existe pas ou n'est plus disponible.">
          <Link to="/products" className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
            Voir tous les produits
          </Link>
        </EmptyState>
      ) : product.error ? (
        <ErrorState message={getErrorMessage(product.error)} onRetry={product.reload} />
      ) : (
        // key : quand on change de produit, taille, couleur et quantité repartent de zéro
        <ProductDetail key={product.data.id} product={product.data} />
      )}
    </div>
  )
}

export default ProductDetailPage