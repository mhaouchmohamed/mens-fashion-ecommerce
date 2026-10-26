// Carte "fantôme" affichée pendant le chargement (même taille que ProductCard : pas de saut de page)
function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white shadow-sm" aria-hidden="true">
      <div className="aspect-[4/5] bg-sand-100" />
      <div className="space-y-2 p-3 sm:p-4">
        <div className="h-3 w-1/3 rounded bg-sand-100" />
        <div className="h-4 w-4/5 rounded bg-sand-100" />
        <div className="h-4 w-1/2 rounded bg-sand-100" />
        <div className="h-3 w-1/4 rounded bg-sand-100" />
        <div className="h-11 rounded-full bg-sand-100 lg:can-hover:hidden" />
      </div>
    </div>
  )
}

export default ProductCardSkeleton