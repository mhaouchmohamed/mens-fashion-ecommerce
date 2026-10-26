import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

function CategoryCard({ category }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-sand-200"
    >
      {category.image && (
        <img
          src={category.image}
          alt={`Catégorie ${category.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      )}

      <div className="absolute inset-0 bg-linear-to-t from-ink/75 via-ink/10 to-transparent transition group-hover:from-ink/85" />

      <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-5">
        <h3 className="font-display text-xl font-bold sm:text-2xl">{category.name}</h3>

        <span className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-3 py-2 text-center text-xs font-semibold leading-tight text-ink transition group-hover:bg-accent group-hover:text-white sm:px-4 sm:text-sm">
          Voir les {category.name.toLowerCase()}
          <ArrowRight size={16} className="hidden transition-transform group-hover:translate-x-1 sm:block" />
        </span>
      </div>
    </Link>
  )
}

export default CategoryCard