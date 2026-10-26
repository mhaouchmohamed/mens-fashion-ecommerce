import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import ConfirmModal from '../../components/ConfirmModal'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import ProductForm from '../../components/ProductForm'
import { useApi } from '../../hooks/useApi'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { adminService } from '../../services/adminService'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'

// Même page pour la création (/create) et la modification (/:id/edit)
function AdminProductFormPage() {
  const { id } = useParams() // undefined en création
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()

  const categories = useApi(() => adminService.categories(), [])
  const product = useApi(() => (isEdit ? adminService.product(id) : Promise.resolve(null)), [id])

  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState(null)
  const [imageToDelete, setImageToDelete] = useState(null)
  const [deletingImage, setDeletingImage] = useState(false)

  usePageTitle(isEdit ? 'Modifier le produit' : 'Ajouter un produit')

  async function handleSubmit(formData) {
    setSubmitting(true)
    setServerErrors(null)

    try {
      if (isEdit) {
        await adminService.updateProduct(id, formData)
        toast.success('Produit modifié.')
      } else {
        await adminService.createProduct(formData)
        toast.success('Produit ajouté.')
      }
      navigate('/admin/products')
    } catch (error) {
      const fields = getFieldErrors(error)

      if (Object.keys(fields).length > 0) {
        setServerErrors(fields)
        toast.error('Veuillez corriger les erreurs du formulaire.')
      } else {
        toast.error(getErrorMessage(error))
      }
      setSubmitting(false)
    }
  }

  async function confirmDeleteImage() {
    setDeletingImage(true)

    try {
      await adminService.deleteProductImage(id, imageToDelete.id)
      toast.success('Image supprimée.')
      setImageToDelete(null)
      product.reload() // le formulaire reste ouvert : ses saisies ne sont pas perdues
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeletingImage(false)
    }
  }

  const loading = categories.loading || (isEdit && product.loading && !product.data)
  const notFound = product.error?.response?.status === 404
  const error = categories.error || product.error

  let content
  if (loading) {
    content = (
      <div className="space-y-6" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-48 animate-pulse rounded-xl bg-sand-100" />
        ))}
      </div>
    )
  } else if (notFound) {
    content = (
      <EmptyState title="Produit introuvable." message="Ce produit n'existe pas ou a été supprimé.">
        <Link to="/admin/products" className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent">
          Retour aux produits
        </Link>
      </EmptyState>
    )
  } else if (error) {
    content = (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={() => {
          categories.reload()
          if (isEdit) product.reload()
        }}
      />
    )
  } else if (categories.data.length === 0) {
    content = (
      <EmptyState title="Aucune catégorie." message="Créez d'abord une catégorie pour pouvoir ajouter un produit." />
    )
  } else {
    content = (
      <ProductForm
        key={product.data?.id ?? 'new'} // nouveau produit ou autre produit : le formulaire repart de zéro
        product={product.data ?? undefined}
        categories={categories.data}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverErrors={serverErrors}
        onDeleteImage={setImageToDelete}
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/admin/products" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-sand-700 transition hover:text-ink">
        <ArrowLeft size={16} /> Retour aux produits
      </Link>

      <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
        {isEdit ? `Modifier le produit${product.data ? ` : ${product.data.name}` : ''}` : 'Ajouter un produit'}
      </h1>

      {content}

      <ConfirmModal
        open={Boolean(imageToDelete)}
        title="Supprimer cette image ?"
        message="L'image sera supprimée définitivement du produit et du serveur."
        loading={deletingImage}
        onConfirm={confirmDeleteImage}
        onCancel={() => setImageToDelete(null)}
      />
    </div>
  )
}

export default AdminProductFormPage