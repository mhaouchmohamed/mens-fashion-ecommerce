import { useSeo } from './useSeo'

// Raccourci : titre seul. Les pages /admin, /cart, /checkout... sont automatiquement en noindex.
export function usePageTitle(title) {
  useSeo({ title })
}