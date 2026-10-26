import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2, X } from 'lucide-react'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024 // 2 Mo, comme ProductRequest

// files : tableau de File (nouvelles images) | onChange(nouveauTableau)
// existing : images déjà enregistrées [{ id, url }] | onRemoveExisting(image) : bouton corbeille (facultatif)
// multiple = false : une seule image (le nouveau fichier remplace le précédent)
function ImageUploader({
  id,
  label,
  help,
  error,
  multiple = false,
  files,
  onChange,
  maxFiles = 8,
  existing = [],
  onRemoveExisting,
}) {
  const inputRef = useRef(null)
  const [previews, setPreviews] = useState([])
  const [localError, setLocalError] = useState('')

  // Les URLs d'aperçu sont créées ici et libérées au nettoyage (pas de fuite de mémoire)
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file))
    setPreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [files])

  function handleSelect(event) {
    const selected = Array.from(event.target.files)
    event.target.value = '' // permet de choisir deux fois le même fichier
    if (selected.length === 0) return

    const problems = []
    const valid = selected.filter((file) => {
      if (!ACCEPTED.includes(file.type)) {
        problems.push(`« ${file.name} » : format refusé (JPG, PNG ou WEBP).`)
        return false
      }
      if (file.size > MAX_SIZE) {
        problems.push(`« ${file.name} » dépasse 2 Mo.`)
        return false
      }
      return true
    })

    let next = multiple ? [...files, ...valid] : valid.slice(0, 1)

    if (multiple && next.length > maxFiles) {
      problems.push(`Maximum ${maxFiles} images par envoi.`)
      next = next.slice(0, maxFiles)
    }

    setLocalError(problems.join(' '))
    if (valid.length > 0) onChange(next)
  }

  const tiles = [
    ...existing.map((image) => ({ key: `e-${image.id}`, src: image.url, image })),
    ...files.map((file, index) => ({ key: `n-${index}-${file.name}`, src: previews[index], index })),
  ]

  const shownError = localError || error

  return (
    <div id={id} tabIndex={-1} className="outline-none">
      <p className="mb-2 text-sm font-medium">{label}</p>

      <div className="flex flex-wrap gap-3">
        {tiles.map((tile) => (
          <div
            key={tile.key}
            className="relative aspect-[4/5] w-24 overflow-hidden rounded-lg border border-sand-200 bg-sand-100 sm:w-28"
          >
            {tile.src && <img src={tile.src} alt="Aperçu" className="h-full w-full object-cover" />}

            {tile.image ? (
              onRemoveExisting && (
                <button
                  type="button"
                  onClick={() => onRemoveExisting(tile.image)}
                  aria-label="Supprimer cette image"
                  className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-full bg-white/90 text-sale shadow transition hover:bg-white"
                >
                  <Trash2 size={16} />
                </button>
              )
            ) : (
              <>
                <span className="absolute bottom-1 left-1 rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">
                  Nouvelle
                </span>
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, i) => i !== tile.index))}
                  aria-label="Retirer cette image"
                  className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:bg-white"
                >
                  <X size={16} />
                </button>
              </>
            )}
          </div>
        ))}

        {(multiple || tiles.length === 0 || files.length === 0) && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[4/5] w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-sand-200 text-xs font-medium text-sand-700 transition hover:border-ink hover:text-ink sm:w-28"
          >
            <ImagePlus size={22} />
            {multiple ? 'Ajouter' : tiles.length > 0 ? 'Changer' : 'Choisir'}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={multiple}
        accept={ACCEPTED.join(',')}
        onChange={handleSelect}
      />

      {help && !shownError && <p className="mt-2 text-xs text-sand-500">{help}</p>}
      {shownError && (
        <p role="alert" className="mt-2 text-sm text-sale">
          {shownError}
        </p>
      )}
    </div>
  )
}

export default ImageUploader