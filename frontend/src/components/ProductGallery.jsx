import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn } from 'lucide-react'

// images : tableau d'URLs | alt : texte alternatif (nom du produit) | children : badges (SALE...)
function ProductGallery({ images, alt, children }) {
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [zoom, setZoom] = useState(null) // { x, y } en % quand la souris survole l'image
  const [failed, setFailed] = useState({}) // URLs d'images qui n'ont pas pu charger

  const count = images.length
  const current = images[index]
  const go = (delta) => setIndex((i) => (i + delta + count) % count)

  // Plein écran : touches Échap / flèches, et blocage du défilement de la page
  useEffect(() => {
    if (!lightbox) return undefined

    function handleKey(event) {
      if (event.key === 'Escape') setLightbox(false)
      if (event.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count)
      if (event.key === 'ArrowRight') setIndex((i) => (i + 1) % count)
    }

    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [lightbox, count])

  function handlePointerMove(event) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    setZoom({
      x: ((event.clientX - box.left) / box.width) * 100,
      y: ((event.clientY - box.top) / box.height) * 100,
    })
  }

  const arrow =
    'absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white'

  if (count === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-xl bg-sand-100 text-sand-500">
        <ImageOff size={40} />
      </div>
    )
  }

  return (
    <div>
      {/* Image principale */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand-100">
        <button
          type="button"
          onClick={() => setLightbox(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setZoom(null)}
          aria-label="Agrandir l'image"
          className="block h-full w-full cursor-zoom-in"
        >
          {failed[current] ? (
            <span className="flex h-full w-full items-center justify-center text-sand-500">
              <ImageOff size={40} />
            </span>
          ) : (
            <img
              src={current}
              alt={`${alt} (image ${index + 1} sur ${count})`}
              fetchPriority="high"
              onError={() => setFailed((state) => ({ ...state, [current]: true }))}
              style={zoom ? { transform: 'scale(2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              className={`h-full w-full object-cover ${zoom ? '' : 'transition-transform duration-300'}`}
            />
          )}
        </button>

        <span className="pointer-events-none absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full bg-white/90 text-ink">
          <ZoomIn size={18} />
        </span>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1">{children}</div>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Image précédente" className={`${arrow} left-3`}>
              <ChevronLeft size={22} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Image suivante" className={`${arrow} right-3`}>
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {/* Miniatures */}
      {count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Afficher l'image ${i + 1}`}
              aria-current={i === index}
              className={`aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-sand-100 transition sm:w-20 ${
                i === index ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Plein écran */}
      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label="Galerie d'images" className="fixed inset-0 z-[60] flex items-center justify-center">
          <div onClick={() => setLightbox(false)} className="absolute inset-0 bg-ink/95" />

          <img src={current} alt={alt} className="relative max-h-[88vh] max-w-[94vw] object-contain" />

          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Fermer"
            className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={24} />
          </button>

          {count > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Image précédente" className={`${arrow} left-3 bg-white/10 text-white hover:bg-white/20`}>
                <ChevronLeft size={24} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Image suivante" className={`${arrow} right-3 bg-white/10 text-white hover:bg-white/20`}>
                <ChevronRight size={24} />
              </button>
              <p className="absolute bottom-4 text-sm text-white/70">
                {index + 1} / {count}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default ProductGallery