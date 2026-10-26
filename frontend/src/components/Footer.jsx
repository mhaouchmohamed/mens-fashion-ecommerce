import { Link } from 'react-router-dom'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { INFO_LINKS, NAV_LINKS, SITE } from '../utils/constants'

const linkClass = 'text-sm text-white/70 transition hover:text-white'

function Footer() {
  // Dans le footer, "Shop" = tout sauf Home
  const shopLinks = NAV_LINKS.filter((link) => link.to !== '/')

  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Marque */}
        <div>
          <p className="font-display text-xl font-extrabold uppercase tracking-tight">{SITE.name}</p>
          <p className="mt-3 text-sm text-white/70">{SITE.tagline}</p>
          <p className="mt-4 text-sm text-white/70">Livraison partout au Maroc.</p>
          <p className="text-sm text-white/70">Paiement à la livraison.</p>
        </div>

        {/* Shop */}
        <nav aria-label="Boutique">
          <h2 className="font-display text-sm font-bold uppercase tracking-widest">Shop</h2>
          <ul className="mt-4 space-y-3">
            {shopLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClass}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Informations */}
        <nav aria-label="Informations">
          <h2 className="font-display text-sm font-bold uppercase tracking-widest">Informations</h2>
          <ul className="mt-4 space-y-3">
            {INFO_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClass}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-widest">Contact</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className={`${linkClass} flex items-center gap-2`}>
                <MessageCircle size={16} /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className={`${linkClass} flex items-center gap-2`}>
                <Phone size={16} /> {SITE.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className={`${linkClass} flex items-center gap-2`}>
                <Mail size={16} /> {SITE.email}
              </a>
            </li>
          </ul>
          <div className="mt-5 flex gap-5">
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>Instagram</a>
            <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" className={linkClass}>Facebook</a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} {SITE.name}. Tous droits réservés.
      </div>
    </footer>
  )
}

export default Footer