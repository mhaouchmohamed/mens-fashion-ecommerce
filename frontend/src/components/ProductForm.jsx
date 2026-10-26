import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Plus, Trash2, Wand2 } from 'lucide-react'
import ImageUploader from './ImageUploader'

const MAX_VARIANTS = 60 // même limite que ProductRequest

// ----- Valeurs de départ -----
function initialValues(product) {
  return {
    name: product?.name ?? '',
    reference: product?.reference ?? '',
    category_id: product ? String(product.category_id) : '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    on_sale: product?.is_on_sale ?? false,
    old_price: product?.old_price != null ? String(product.old_price) : '',
    stock: product ? String(product.stock) : '0',
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
  }
}

let variantCounter = 0
const newVariant = (data = {}) => ({
  key: ++variantCounter, // clé React (l'id de la base peut être absent)
  id: data.id ?? null,
  size: data.size ?? '',
  color: data.color ?? '',
  stock: String(data.stock ?? 0),
  additional_price: String(data.additional_price ?? 0),
})

const variantKey = (v) => `${v.size.trim().toLowerCase()}|${v.color.trim().toLowerCase()}`
const splitList = (text) => [...new Set(text.split(',').map((item) => item.trim()).filter(Boolean))]

// ----- Composants d'affichage -----
const inputClass = (hasError) =>
  `min-h-12 w-full rounded-lg border bg-white px-4 text-base outline-none transition focus:border-ink ${
    hasError ? 'border-sale' : 'border-sand-200'
  }`

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-sand-200 bg-white p-4 sm:p-6">
      <h2 className="mb-4 font-display text-lg font-bold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function Field({ name, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={`field-${name}`} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-sand-500">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

// Place le curseur sur le premier champ en erreur
const FOCUS_ORDER = ['name', 'reference', 'category_id', 'price', 'old_price', 'stock', 'main_image', 'images']

function focusFirstError(errors) {
  const keys = Object.keys(errors)
  const first =
    FOCUS_ORDER.find((key) => errors[key]) ??
    keys.find((key) => key.startsWith('variants.')) ??
    (keys.find((key) => key.startsWith('images.')) && 'images')

  const element = first && document.getElementById(`field-${first}`)
  element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  element?.focus({ preventScroll: true })
}

// ----- Le formulaire -----
// product : produit existant (modification) ou undefined (création)
// onSubmit(formData) | serverErrors : erreurs Laravel { champ: 'message' } | onDeleteImage(image)
function ProductForm({ product, categories, onSubmit, submitting, serverErrors, onDeleteImage }) {
  const isEdit = Boolean(product)
  const hadVariants = (product?.variants?.length ?? 0) > 0

  const [values, setValues] = useState(() => initialValues(product))
  const [variants, setVariants] = useState(() => (product?.variants ?? []).map(newVariant))
  const [mainImage, setMainImage] = useState(null) // nouveau fichier
  const [gallery, setGallery] = useState([]) // nouveaux fichiers
  const [errors, setErrors] = useState({})
  const [generator, setGenerator] = useState({ sizes: '', colors: '', stock: '5' })
  const [generatorError, setGeneratorError] = useState('')

  // Erreurs venant de Laravel : on les affiche et on place le curseur
  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors(serverErrors)
      focusFirstError(serverErrors)
    }
  }, [serverErrors])

  const clearError = (...keys) =>
    setErrors((current) => {
      if (!keys.some((key) => current[key])) return current
      const next = { ...current }
      keys.forEach((key) => delete next[key])
      return next
    })

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    clearError(name)
  }

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target
    setValue(name, type === 'checkbox' ? checked : value)
  }

  // ----- Variantes -----
  function updateVariant(index, field, value) {
    setVariants((current) => current.map((v, i) => (i === index ? { ...v, [field]: value } : v)))
    clearError(`variants.${index}.size`, `variants.${index}.color`, `variants.${index}.stock`, `variants.${index}.additional_price`)
  }

  function removeVariant(index) {
    setVariants((current) => current.filter((_, i) => i !== index))
    // Les numéros de lignes changent : on efface les erreurs de variantes
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith('variants.'))))
  }

  function generateVariants() {
    const sizes = splitList(generator.sizes)
    const colors = splitList(generator.colors)

    if (sizes.length === 0 && colors.length === 0) {
      setGeneratorError('Saisissez au moins une taille ou une couleur.')
      return
    }

    const stock = Number(generator.stock)
    if (!Number.isInteger(stock) || stock < 0) {
      setGeneratorError('Le stock par défaut doit être un entier positif ou nul.')
      return
    }

    const known = new Set(variants.map(variantKey))
    const created = []

    ;(sizes.length ? sizes : ['']).forEach((size) =>
      (colors.length ? colors : ['']).forEach((color) => {
        const variant = newVariant({ size, color, stock })
        if (!known.has(variantKey(variant))) {
          known.add(variantKey(variant))
          created.push(variant)
        }
      }),
    )

    if (variants.length + created.length > MAX_VARIANTS) {
      setGeneratorError(`Maximum ${MAX_VARIANTS} variantes par produit.`)
      return
    }

    setGeneratorError('')
    setVariants((current) => [...current, ...created])
    setGenerator((current) => ({ ...current, sizes: '', colors: '' }))
  }

  const totalVariantStock = variants.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0)

  // ----- Validation côté React (Laravel revalide tout) -----
  function validate() {
    const found = {}
    const price = Number(values.price)

    if (!values.name.trim()) found.name = 'Le nom du produit est obligatoire.'
    if (!values.reference.trim()) found.reference = 'La référence est obligatoire.'
    if (!values.category_id) found.category_id = 'Veuillez choisir une catégorie.'

    if (values.price === '') found.price = 'Le prix est obligatoire.'
    else if (!(price > 0)) found.price = 'Le prix doit être supérieur à 0.'

    if (values.on_sale && !(Number(values.old_price) > price)) {
      found.old_price = "L'ancien prix doit être supérieur au prix actuel."
    }

    if (!isEdit && !mainImage) found.main_image = "L'image principale est obligatoire."

    if (variants.length === 0) {
      const stock = Number(values.stock)
      if (values.stock === '' || !Number.isInteger(stock) || stock < 0) {
        found.stock = 'Le stock doit être un entier positif ou nul.'
      }
    }

    const seen = new Set()
    variants.forEach((variant, index) => {
      const stock = Number(variant.stock)

      if (!variant.size.trim() && !variant.color.trim()) {
        found[`variants.${index}.size`] = 'Indiquez une taille ou une couleur.'
      }
      if (variant.stock === '' || !Number.isInteger(stock) || stock < 0) {
        found[`variants.${index}.stock`] = 'Stock invalide.'
      }
      if (variant.additional_price !== '' && !(Number(variant.additional_price) >= 0)) {
        found[`variants.${index}.additional_price`] = 'Montant invalide.'
      }
      if (seen.has(variantKey(variant))) {
        found[`variants.${index}.size`] ||= 'Cette combinaison taille/couleur existe déjà.'
      }
      seen.add(variantKey(variant))
    })

    return found
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const found = validate()
    setErrors(found)

    if (Object.keys(found).length > 0) {
      focusFirstError(found)
      return
    }

    // ----- FormData : cases en "1" / "0", jamais true / false -----
    const data = new FormData()
    data.append('name', values.name.trim())
    data.append('reference', values.reference.trim())
    data.append('category_id', values.category_id)
    data.append('description', values.description.trim())
    data.append('price', values.price)
    data.append('old_price', values.on_sale ? values.old_price : '') // vide = promotion retirée
    data.append('is_active', values.is_active ? '1' : '0')
    data.append('is_featured', values.is_featured ? '1' : '0')

    if (variants.length === 0) {
      data.append('stock', values.stock)
      if (hadVariants) data.append('clear_variants', '1') // toutes les variantes ont été retirées
    } else {
      variants.forEach((variant, index) => {
        if (variant.id) data.append(`variants[${index}][id]`, variant.id)
        if (variant.size.trim()) data.append(`variants[${index}][size]`, variant.size.trim())
        if (variant.color.trim()) data.append(`variants[${index}][color]`, variant.color.trim())
        data.append(`variants[${index}][stock]`, variant.stock)
        data.append(`variants[${index}][additional_price]`, variant.additional_price || '0')
      })
    }

    if (mainImage) data.append('main_image', mainImage)
    gallery.forEach((file) => data.append('images[]', file))

    onSubmit(data)
  }

  const common = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    className: inputClass(errors[name]),
  })

  const galleryError = Object.entries(errors).find(([key]) => key === 'images' || key.startsWith('images.'))?.[1]

  const discount =
    values.on_sale && Number(values.old_price) > Number(values.price) && Number(values.price) > 0
      ? Math.round(((Number(values.old_price) - Number(values.price)) / Number(values.old_price)) * 100)
      : null

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Section title="Informations">
        <Field name="name" label="Nom du produit" error={errors.name}>
          <input {...common('name')} type="text" maxLength={150} placeholder="Jacket Noir Premium" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="reference" label="Référence" error={errors.reference}>
            <input {...common('reference')} type="text" maxLength={50} placeholder="JAC-010" />
          </Field>

          <Field name="category_id" label="Catégorie" error={errors.category_id}>
            <select {...common('category_id')}>
              <option value="">Choisir une catégorie</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.is_active ? '' : ' (désactivée)'}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field name="description" label="Description" error={errors.description}>
          <textarea
            {...common('description')}
            rows={5}
            maxLength={5000}
            className={`${inputClass(errors.description)} py-3`}
            placeholder="Matière, coupe, entretien..."
          />
        </Field>

        {isEdit && (
          <p className="text-xs text-sand-500">
            URL du produit : <span className="font-medium text-sand-700">/product/{product.slug}</span> (elle ne change pas
            quand on modifie le nom).
          </p>
        )}
      </Section>

      <Section title="Prix">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="price" label="Prix (MAD)" error={errors.price}>
            <input {...common('price')} type="number" inputMode="decimal" min="0" step="0.01" placeholder="499" />
          </Field>

          {values.on_sale && (
            <Field
              name="old_price"
              label="Ancien prix (MAD)"
              error={errors.old_price}
              hint={discount ? `Réduction affichée : -${discount}%` : undefined}
            >
              <input {...common('old_price')} type="number" inputMode="decimal" min="0" step="0.01" placeholder="649" />
            </Field>
          )}
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="on_sale"
            checked={values.on_sale}
            onChange={handleChange}
            className="size-5 accent-ink"
          />
          Produit en promotion (affiche l'ancien prix barré et le badge SALE)
        </label>
      </Section>

      <Section title="Images">
        <ImageUploader
          id="field-main_image"
          label={isEdit ? 'Image principale (laisser vide pour la conserver)' : 'Image principale'}
          help="JPG, PNG ou WEBP, 2 Mo maximum."
          error={errors.main_image}
          files={mainImage ? [mainImage] : []}
          onChange={(files) => {
            setMainImage(files[0] ?? null)
            clearError('main_image')
          }}
          existing={!mainImage && product?.main_image ? [{ id: 'main', url: product.main_image }] : []}
        />

        <ImageUploader
          id="field-images"
          label="Images supplémentaires (galerie)"
          help="Jusqu'à 8 images par envoi, 2 Mo chacune."
          error={galleryError}
          multiple
          files={gallery}
          onChange={(files) => {
            setGallery(files)
            clearError('images')
          }}
          existing={product?.images ?? []}
          onRemoveExisting={onDeleteImage}
        />
      </Section>

      <Section title="Stock et variantes">
        {variants.length === 0 ? (
          <Field name="stock" label="Stock général" error={errors.stock} hint="Ou ajoutez des variantes taille/couleur ci-dessous.">
            <input {...common('stock')} type="number" inputMode="numeric" min="0" step="1" />
          </Field>
        ) : (
          <p className="rounded-lg bg-sand-100 px-4 py-3 text-sm">
            Stock total : <strong>{totalVariantStock}</strong> (somme des variantes, calculé automatiquement).
          </p>
        )}

        {/* Générateur : tailles x couleurs */}
        <details className="rounded-lg border border-sand-200 p-4">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
            <Wand2 size={16} /> Générer des variantes
          </summary>

          <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="gen-sizes" className="mb-1 block text-xs font-medium">Tailles (séparées par des virgules)</label>
                <input
                  id="gen-sizes"
                  value={generator.sizes}
                  onChange={(e) => setGenerator({ ...generator, sizes: e.target.value })}
                  placeholder="S, M, L, XL"
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label htmlFor="gen-colors" className="mb-1 block text-xs font-medium">Couleurs (séparées par des virgules)</label>
                <input
                  id="gen-colors"
                  value={generator.colors}
                  onChange={(e) => setGenerator({ ...generator, colors: e.target.value })}
                  placeholder="Noir, Blanc"
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label htmlFor="gen-stock" className="mb-1 block text-xs font-medium">Stock par variante</label>
                <input
                  id="gen-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={generator.stock}
                  onChange={(e) => setGenerator({ ...generator, stock: e.target.value })}
                  className={inputClass(false)}
                />
              </div>
            </div>
            {generatorError && <p role="alert" className="text-sm text-sale">{generatorError}</p>}
            <button
              type="button"
              onClick={generateVariants}
              className="min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent"
            >
              Générer les combinaisons
            </button>
            <p className="text-xs text-sand-500">Les combinaisons déjà présentes ne sont pas dupliquées.</p>
          </div>
        </details>

        {/* Liste des variantes */}
        {variants.length > 0 && (
          <ul className="space-y-3">
            {variants.map((variant, index) => {
              const sizeError = errors[`variants.${index}.size`] || errors[`variants.${index}.color`]
              const stockError = errors[`variants.${index}.stock`]
              const priceError = errors[`variants.${index}.additional_price`]

              return (
                <li key={variant.key} className="rounded-lg border border-sand-200 p-3 sm:p-4">
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <div>
                      <label htmlFor={`field-variants.${index}.size`} className="mb-1 block text-xs font-medium">Taille</label>
                      <input
                        id={`field-variants.${index}.size`}
                        value={variant.size}
                        onChange={(e) => updateVariant(index, 'size', e.target.value)}
                        placeholder="M"
                        className={inputClass(sizeError)}
                      />
                    </div>
                    <div>
                      <label htmlFor={`field-variants.${index}.color`} className="mb-1 block text-xs font-medium">Couleur</label>
                      <input
                        id={`field-variants.${index}.color`}
                        value={variant.color}
                        onChange={(e) => updateVariant(index, 'color', e.target.value)}
                        placeholder="Noir"
                        className={inputClass(sizeError)}
                      />
                    </div>
                    <div>
                      <label htmlFor={`field-variants.${index}.stock`} className="mb-1 block text-xs font-medium">Stock</label>
                      <input
                        id={`field-variants.${index}.stock`}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        value={variant.stock}
                        onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                        className={inputClass(stockError)}
                      />
                    </div>
                    <div>
                      <label htmlFor={`field-variants.${index}.additional_price`} className="mb-1 block text-xs font-medium">Supplément (MAD)</label>
                      <input
                        id={`field-variants.${index}.additional_price`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={variant.additional_price}
                        onChange={(e) => updateVariant(index, 'additional_price', e.target.value)}
                        className={inputClass(priceError)}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex items-start justify-between gap-3">
                    <div className="text-sm text-sale">
                      {[sizeError, stockError, priceError].filter(Boolean).map((message) => (
                        <p key={message} role="alert">{message}</p>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      aria-label={`Supprimer la variante ${index + 1}`}
                      className="flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium text-sale transition hover:bg-sale/10"
                    >
                      <Trash2 size={16} /> Retirer
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <button
          type="button"
          onClick={() => setVariants((current) => [...current, newVariant()])}
          disabled={variants.length >= MAX_VARIANTS}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 text-sm font-semibold transition hover:bg-ink hover:text-white disabled:opacity-50"
        >
          <Plus size={16} /> Ajouter une variante
        </button>
      </Section>

      <Section title="Options">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="is_active" checked={values.is_active} onChange={handleChange} className="size-5 accent-ink" />
          Produit actif (visible dans la boutique)
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="is_featured" checked={values.is_featured} onChange={handleChange} className="size-5 accent-ink" />
          Produit vedette (affiché dans « Produits populaires »)
        </label>
      </Section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          to="/admin/products"
          className="flex min-h-12 items-center justify-center rounded-full border border-ink px-8 font-semibold transition hover:bg-sand-100"
        >
          Annuler
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 font-semibold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 size={18} className="animate-spin" />}
          {submitting ? 'Envoi en cours...' : isEdit ? 'Enregistrer les modifications' : 'Ajouter le produit'}
        </button>
      </div>
    </form>
  )
}

export default ProductForm