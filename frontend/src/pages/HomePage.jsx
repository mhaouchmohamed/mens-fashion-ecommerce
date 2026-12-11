import { Link } from 'react-router-dom'
import { ArrowRight, Banknote, MessageCircle, Truck } from 'lucide-react'
import CategoryCard from '../components/CategoryCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import ProductGrid from '../components/ProductGrid'
import SectionHeader from '../components/SectionHeader'
import { useApi } from '../hooks/useApi'
import { categoryService } from '../services/categoryService'
import { productService } from '../services/productService'
import { HERO_IMAGE, SITE } from '../utils/constants'
import { getErrorMessage } from '../utils/apiErrors'

const PERKS = [
  { icon: Truck, title: 'Livraison partout au Maroc', text: 'Gratuite dès 1 000 MAD' },
  { icon: Banknote, title: 'Paiement à la livraison', text: 'Vous payez à la réception' },
  { icon: MessageCircle, title: 'Service client WhatsApp', text: 'Une question ? On vous répond' },
]

function HomePage() {
  const categories = useApi(() => categoryService.list(), [])
  const featured = useApi(() => productService.featured().then((res) => res.data), [])

  return (
    <>
      {/* ===== Hero ===== */}
      <section className="relative isolate overflow-hidden bg-linear-to-br from-ink to-sand-700 text-white">
        {/* Si hero.jpg n'existe pas, l'image se cache et le dégradé reste */}
        <img
          src={HERO_IMAGE}
          alt=""
          fetchPriority="high"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
          
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[65%_center] opacity-60 sm:object-center"

        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink/80 via-ink/40 to-transparent" />

        <div className="container-page flex min-h-[70vh] flex-col justify-center py-20 lg:min-h-[80vh]">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sand-200">New Collection</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
            {SITE.tagline}
          </h1>
          <p className="mt-5 max-w-lg text-base text-white/80 sm:text-lg">
            Découvrez notre nouvelle collection. Livraison partout au Maroc, paiement à la livraison.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/products"
              className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-8 font-semibold text-ink transition hover:bg-accent hover:text-white"
            >
              Shop Now <ArrowRight size={18} />
            </Link>
            <a
              href="#categories"
              className="flex min-h-12 items-center justify-center rounded-full border border-white/70 px-8 font-semibold transition hover:bg-white hover:text-ink"
            >
              Découvrir la collection
            </a>
          </div>
        </div>
      </section>

      {/* ===== Bandeau de réassurance ===== */}
      <section className="border-b border-sand-200 bg-white">
        <div className="container-page grid gap-4 py-6 sm:grid-cols-3">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon size={28} className="shrink-0 text-accent" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-sand-700">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Shop by Category ===== */}
      <section id="categories" className="container-page scroll-mt-16 pt-14 sm:pt-20">
        <SectionHeader title="Shop by Category" subtitle="Trouvez votre style en quelques clics." />

        {categories.error ? (
          <ErrorState message={getErrorMessage(categories.error)} onRetry={categories.reload} />
        ) : categories.loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] animate-pulse rounded-xl bg-sand-100" />
            ))}
          </div>
        ) : categories.data.length === 0 ? (
          <EmptyState title="Aucune catégorie pour le moment." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {categories.data.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        )}
      </section>

      {/* ===== Produits populaires ===== */}
      <section className="container-page pt-14 sm:pt-20">
        <SectionHeader
          title="Produits populaires"
          subtitle="Les pièces préférées de nos clients."
          to="/products"
          linkLabel="Voir tout"
        />

        {featured.error ? (
          <ErrorState message={getErrorMessage(featured.error)} onRetry={featured.reload} />
        ) : (
          <ProductGrid
            products={featured.data ?? []}
            loading={featured.loading}
            skeletonCount={4}
            emptyTitle="Aucun produit populaire pour le moment."
          />
        )}
      </section>
    </>
  )
}

export default HomePage