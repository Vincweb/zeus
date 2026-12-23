import { useT } from '../i18n'
import { setTheme, THEMES, useTheme, type Theme } from '../theme'
import { cx, MonitorIcon, MoonIcon, SunIcon } from './ui'

export const THEME_ICON: Record<Theme, typeof MonitorIcon> = {
  system: MonitorIcon,
  dark: MoonIcon,
  light: SunIcon,
}

/** How the page is lit: as the system says, dark or light — remembered in this browser. */
export const ThemeSwitch = ({ className }: { className?: string }) => {
  const t = useT()
  const theme = useTheme()
  return (
    <div
      role="group"
      aria-label={t.theme.label}
      className={cx('flex rounded-full border border-line bg-panel p-0.5', className)}
    >
      {THEMES.map((one) => {
        const Icon = THEME_ICON[one]
        return (
          <button
            key={one}
            type="button"
            aria-pressed={theme === one}
            aria-label={t.theme.name[one]}
            title={t.theme.title[one]}
            onClick={() => setTheme(one)}
            className={cx(
              'grid h-[21px] w-7 place-items-center rounded-full transition-colors',
              theme === one ? 'bg-text text-bg' : 'text-muted hover:text-text',
            )}
          >
            <Icon width="12" height="12" />
          </button>
        )
      })}
    </div>
  )
}
