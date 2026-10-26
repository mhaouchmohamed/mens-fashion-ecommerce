import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import ImageUploader from './ImageUploader'

const inputClass = (hasError) =>
  `min-h-12 w-full rounded-lg border bg-white px-4 text-base outline-none transition focus:border-ink ${
    hasError ? 'border-sale' : 'border-sand-200'
  }`

// category : catégorie à modifier, ou null pour une création
// onSubmit(formData) | serverErrors : erreurs Laravel { champ: 'message' }
function CategoryFormModal({ category, serverErrors, submitting, onSubmit, onClose }) {
  const isEdit = Boolean(category)

  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [isActive, setIsActive] = useState(category?.is_active ?? true)
  const [image, setImage] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (serverErrors) setErrors(serverErrors)
  }, [serverErrors])

  useEffect(() => {
    const handleKey = (event) => event.key === 'Escape' && !submitting && onClose()

    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [submitting, onClose])

  function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    if (!name.trim()) {
      setErrors({ name: 'Le nom de la catégorie est obligatoire.' })
      document.getElementById('cat-name')?.focus()
      return
    }

    const data = new FormData()
    data.append('name', name.trim())
    data.append('description', description.trim())
    data.append('is_active', isActive ? '1' : '0')
    if (image) data.append('image', image)

    onSubmit(data)
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="cat-title" className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <div onClick={() => !submitting && onClose()} className="absolute inset-0 bg-ink/60" />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6"
      >
        <h2 id="cat-title" className="font-display text-xl font-bold">
          {isEdit ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
        </h2>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-sm font-medium">Nom</label>
            <input
              id="cat-name"
              value={name}
              maxLength={100}
              autoFocus
              onChange={(event) => {
                setName(event.target.value)
                setErrors((current) => ({ ...current, name: undefined }))
              }}
              aria-invalid={Boolean(errors.name)}
              className={inputClass(errors.name)}
              placeholder="Accessoires"
            />
            {errors.name && <p role="alert" className="mt-1 text-sm text-sale">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="cat-description" className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              id="cat-description"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={`${inputClass(errors.description)} py-3`}
            />
            {errors.description && <p role="alert" className="mt-1 text-sm text-sale">{errors.description}</p>}
          </div>

          <ImageUploader
            label={isEdit ? "Image (laisser vide pour la conserver)" : 'Image'}
            help="JPG, PNG ou WEBP, 2 Mo maximum."
            error={errors.image}
            files={image ? [image] : []}
            onChange={(files) => setImage(files[0] ?? null)}
            existing={!image && category?.image ? [{ id: 'current', url: category.image }] : []}
          />

          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="mt-0.5 size-5 shrink-0 accent-ink" />
            <span>
              Catégorie active (visible dans la boutique)
              <span className="block text-xs text-sand-500">Désactivée, elle masque aussi tous ses produits.</span>
            </span>
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={submitting} className="min-h-12 rounded-full border border-ink px-6 text-sm font-semibold transition hover:bg-sand-100 disabled:opacity-60">
            Annuler
          </button>
          <button type="submit" disabled={submitting} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60">
            {submitting && <Loader2 size={16} className="animate-spin" />}
            {isEdit ? 'Enregistrer' : 'Ajouter la catégorie'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CategoryFormModal