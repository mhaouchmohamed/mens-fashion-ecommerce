// 499 => "499 MAD" ; 1497.5 => "1 497,5 MAD"
export function formatPrice(value) {
  return `${Number(value).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} MAD`
}

// "2026-10-20T14:32:00+01:00" => "20/10/2026 14:32"
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// "0612345678", "+212612345678" ou "00212612345678" => "212612345678" (format wa.me)
export function toWhatsappNumber(phone) {
  const digits = String(phone).replace(/[^\d+]/g, '')

  if (digits.startsWith('+')) return digits.slice(1)
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('0')) return `212${digits.slice(1)}`
  return digits
}