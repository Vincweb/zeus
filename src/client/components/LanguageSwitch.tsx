import { LANGS, setLang, useLang, useT, type Lang } from '../i18n'
import { cx } from './ui'

const LABEL: Record<Lang, string> = { en: 'EN', fr: 'FR' }

/** The one setting the page has: its language, remembered in this browser. */
export const LanguageSwitch = ({ className }: { className?: string }) => {
  const t = useT()
  const lang = useLang()
  return (
    <div
      role="group"
      aria-label={t.language.label}
      className={cx('flex rounded-full border border-line bg-panel p-0.5 text-[11.5px]', className)}
    >
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={cx(
            'rounded-full px-2.5 py-0.5 font-medium transition-colors',
            lang === code ? 'bg-text text-bg' : 'text-muted hover:text-text',
          )}
        >
          {LABEL[code]}
        </button>
      ))}
    </div>
  )
}
