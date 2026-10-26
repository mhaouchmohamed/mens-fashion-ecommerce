import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'

function SearchBar({ autoFocus = false, onSearch }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [value, setValue] = useState(searchParams.get('q') ?? '')

  function handleSubmit(event) {
    event.preventDefault()
    const query = value.trim()

    if (query.length < 2) return // Laravel exige au moins 2 caractères

    navigate(`/search?q=${encodeURIComponent(query)}`)
    onSearch?.() // permet à la navbar de fermer le panneau
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative">
      <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sand-500" />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoFocus={autoFocus}
        enterKeyHint="search"
        placeholder="Rechercher : jacket noir, sneakers, JAC-001..."
        aria-label="Rechercher un produit"
        // text-base = 16px : évite le zoom automatique d'iOS dans les champs
        className="w-full rounded-full border border-sand-200 bg-white py-3 pl-12 pr-4 text-base outline-none transition focus:border-ink"
      />
    </form>
  )
}

export default SearchBar