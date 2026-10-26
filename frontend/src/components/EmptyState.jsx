// Affiché quand il n'y a rien à montrer (aucun produit, panier vide...)
// Les enfants (children) servent à ajouter un bouton d'action.
function EmptyState({ title, message, children }) {
  return (
    <div className="rounded-xl border border-dashed border-sand-200 bg-white px-6 py-14 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {message && <p className="mx-auto mt-2 max-w-md text-sm text-sand-700">{message}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}

export default EmptyState