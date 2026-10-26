import { Link } from 'react-router-dom'
import PagePlaceholder from '../components/PagePlaceholder'

function NotFoundPage() {
  return (
    <PagePlaceholder title="404 : page introuvable">
      <p><Link to="/">Retour à l'accueil</Link></p>
    </PagePlaceholder>
  )
}

export default NotFoundPage