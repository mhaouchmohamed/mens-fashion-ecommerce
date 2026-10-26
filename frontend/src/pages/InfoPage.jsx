import { MessageCircle, Phone, Mail } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import { SITE } from '../utils/constants'
import { INFO_PAGES } from '../utils/infoPages'

function InfoPage({ pageKey }) {
  const page = INFO_PAGES[pageKey]

  usePageTitle(page.title)

  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      <PageHeader title={page.title} description={page.intro} />

      <div className="space-y-8">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-bold">{section.heading}</h2>
            <p className="mt-2 text-sand-700">{section.text}</p>
          </section>
        ))}
      </div>

      {pageKey === 'contact' && (
        <ul className="mt-8 space-y-3">
          <li>
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-3 rounded-xl border border-sand-200 bg-white px-5 font-medium transition hover:border-ink">
              <MessageCircle size={20} className="text-accent" /> WhatsApp
            </a>
          </li>
          <li>
            <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="flex min-h-12 items-center gap-3 rounded-xl border border-sand-200 bg-white px-5 font-medium transition hover:border-ink">
              <Phone size={20} className="text-accent" /> {SITE.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${SITE.email}`} className="flex min-h-12 items-center gap-3 rounded-xl border border-sand-200 bg-white px-5 font-medium transition hover:border-ink">
              <Mail size={20} className="text-accent" /> {SITE.email}
            </a>
          </li>
        </ul>
      )}
    </div>
  )
}

export default InfoPage