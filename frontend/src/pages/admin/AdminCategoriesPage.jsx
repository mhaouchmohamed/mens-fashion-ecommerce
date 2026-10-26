import { useState } from 'react'
import { ImageOff, Pencil, Plus, Trash2 } from 'lucide-react'
import CategoryFormModal from '../../components/CategoryFormModal'
import ConfirmModal from '../../components/ConfirmModal'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import { useApi } from '../../hooks/useApi'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'

function AdminCategoriesPage() {
  const toast = useToast()
  const categories = useApi(() => adminService.categories(), [])

  // editing : null (fermé) | 'new' | la catégorie à modifier
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  usePageTitle('Catégories')

  function openForm(target) {
    setServerErrors(null)
    setEditing(target)
  }

  async function handleSubmit(formData) {
    setSubmitting(true)
    setServerErrors(null)

    try {
      if (editing === 'new') {
        await adminService.createCategory(formData)
        toast.success('Catégorie ajoutée.')
      } else {
        await adminService.updateCategory(editing.id, formData)
        toast.success('Catégorie modifiée.')
      }
      setEditing(null)
      categories.reload()
    } catch (error) {
      const fields = getFieldErrors(error)

      if (Object.keys(fields).length > 0) setServerErrors(fields)
      else toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function confirmDelete() {
    setDeleting(true)

    try {
      await adminService.deleteCategory(toDelete.id)
      toast.success('Catégorie supprimée.')
      setToDelete(null)
      categories.reload()
    } catch (error) {
      // 422 : « Impossible de supprimer une catégorie qui contient des produits... »
      toast.error(getFieldErrors(error).category || getErrorMessage(error))
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const list = categories.data ?? []

  let content
  if (categories.error && !categories.data) {
    content = <ErrorState message={getErrorMessage(categories.error)} onRetry={categories.reload} />
  } else if (categories.loading && !categories.data) {
    content = (
      <div className="space-y-2" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-xl bg-sand-100" />
        ))}
      </div>
    )
  } else if (list.length === 0) {
    content = (
      <EmptyState title="Aucune catégorie." message="Créez votre première catégorie pour pouvoir ajouter des produits.">
        <button type="button" onClick={() => openForm('new')} className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
          + Ajouter une catégorie
        </button>
      </EmptyState>
    )
  } else {
    content = (
      <ul className="space-y-3">
        {list.map((category) => (
          <li key={category.id} className="flex items-center gap-3 rounded-xl border border-sand-200 bg-white p-3 sm:gap-4 sm:p-4">
            <span className="flex aspect-[4/5] w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sand-100 text-sand-500 sm:w-16">
              {category.image ? (
                <img src={category.image} alt={category.name} loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <ImageOff size={20} />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-semibold">{category.name}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${category.is_active ? 'bg-success/15 text-success' : 'bg-sand-100 text-sand-700'}`}>
                  {category.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="truncate text-xs text-sand-500">/category/{category.slug}</p>
              <p className="text-sm text-sand-700">
                {category.products_count} produit{category.products_count > 1 ? 's' : ''}
              </p>
            </div>

            <div className="flex shrink-0 items-center">
              <button type="button" onClick={() => openForm(category)} aria-label={`Modifier ${category.name}`} className="flex size-11 items-center justify-center rounded-full transition hover:bg-sand-100">
                <Pencil size={18} />
              </button>
              <button type="button" onClick={() => setToDelete(category)} aria-label={`Supprimer ${category.name}`} className="flex size-11 items-center justify-center rounded-full text-sale transition hover:bg-sale/10">
                <Trash2 size={18} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Catégories</h1>
          <p className="text-sm text-sand-700">Le lien d'une catégorie ne change jamais, même si vous la renommez.</p>
        </div>
        <button type="button" onClick={() => openForm('new')} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
          <Plus size={18} /> Ajouter une catégorie
        </button>
      </div>

      {content}

      {editing && (
        <CategoryFormModal
          key={editing === 'new' ? 'new' : editing.id}
          category={editing === 'new' ? null : editing}
          serverErrors={serverErrors}
          submitting={submitting}
          onSubmit={handleSubmit}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Êtes-vous sûr de vouloir supprimer cette catégorie ?"
        message={
          toDelete
            ? toDelete.products_count > 0
              ? `« ${toDelete.name} » contient ${toDelete.products_count} produit(s) : la suppression sera refusée. Désactivez-la plutôt, ou déplacez d'abord ses produits.`
              : `« ${toDelete.name} » sera supprimée définitivement.`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

export default AdminCategoriesPage