import { currentLang, currentT } from './i18n'

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
]

/** « il y a 3 jours », « 3 days ago », from an ISO date. Empty for no date at all. */
export const ago = (iso: string | null, now = Date.now()) => {
  if (!iso) return ''
  const relative = new Intl.RelativeTimeFormat(currentT().locale, { numeric: 'auto' })
  const seconds = (new Date(iso).getTime() - now) / 1000
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit)
  }
  return currentT().justNow
}

/** A count and its noun: French keeps 0 and 1 singular, English only 1. */
export const plural = (count: number, one: string, many: string) =>
  `${count} ${(currentLang() === 'fr' ? count > 1 : count !== 1) ? many : one}`

export const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString(currentT().locale, { hour: '2-digit', minute: '2-digit' })
