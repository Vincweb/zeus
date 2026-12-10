import { currentLang } from '.'
import { toFrench } from './serverRules'

/** One message of the server, in the page's language: the server itself only speaks English. */
export const serverText = (text: string): string => (currentLang() === 'fr' ? toFrench(text) : text)
