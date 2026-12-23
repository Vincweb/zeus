import type { ReactNode } from 'react'
import type { ZeusVersion } from '../../shared/types'
import { Badge, BoltIcon } from './ui'
import { releaseNotes } from './ZeusUpdate'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeSwitch } from './ThemeSwitch'
import { useT } from '../i18n'

const REPOSITORY = 'https://github.com/Vincweb/zeus'

const FooterLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="hover:text-text hover:underline">
    {children}
  </a>
)

/** The end of the page: which Zeus this is, what it does and does not, and where to read more. */
export const Footer = ({ version, zeus }: { version: string; zeus: ZeusVersion | null }) => {
  const t = useT()
  return (
    <footer className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5 text-[12px] text-faint">
      <span className="flex items-center gap-1.5 text-muted">
        <BoltIcon className="text-accent" width="13" height="13" />
        <span className="font-medium">Zeus {version || __APP_VERSION__}</span>
        {zeus?.outdated && (
          <>
            <Badge tone="info" title={t.footer.newerTitle}>
              {t.footer.available(zeus.latest)}
            </Badge>
            <FooterLink href={releaseNotes(zeus.latest)}>{t.footer.whatsNew}</FooterLink>
          </>
        )}
        {__APP_DEV__ && (
          <Badge tone="warn" title={t.footer.devTitle}>
            dev
          </Badge>
        )}
      </span>
      <span>{t.footer.promise}</span>
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:ml-auto" aria-label="Zeus">
        <FooterLink href={REPOSITORY}>GitHub</FooterLink>
        <FooterLink href={`${REPOSITORY}#readme`}>Documentation</FooterLink>
        <FooterLink href="https://www.npmjs.com/package/@vincweb/zeus">npm</FooterLink>
        <FooterLink href={`${REPOSITORY}/issues`}>{t.footer.report}</FooterLink>
        <ThemeSwitch />
        <LanguageSwitch />
      </nav>
    </footer>
  )
}
