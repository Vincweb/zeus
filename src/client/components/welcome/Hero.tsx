import { useEffect } from 'react'
import { fleetPath, setupPath } from '../../../shared/routes'
import { useT } from '../../i18n'
import { navigate } from '../../router'
import { ArrowRightIcon, Link } from '../ui'
import { FleetArt } from './FleetArt'
import { mainEntry } from './homeEntries'
import { useHomes } from './useHomes'

const BUTTON =
  'inline-flex max-w-full items-center gap-2 rounded-lg bg-accent-fill px-5 py-2.5 text-[14px] font-medium text-on-accent hover:brightness-105'

/**
 * Enter goes where the button goes, as long as nothing has the focus: a field, a card or a link
 * that has it keeps its own Enter.
 */
const useEnter = (to: string | null) => {
  useEffect(() => {
    if (to === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat || event.defaultPrevented || event.isComposing)
        return
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (event.target !== document.body) return
      event.preventDefault()
      navigate(to)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [to])
}

/**
 * The way in, under the pitch. With a folder to offer — the one Zeus was started in, or the one
 * opened last — the button opens it, and each of its accounts is one click away. With none, it
 * leads to choosing one. Until the folders are read, it points at their section, further down.
 */
const WayIn = () => {
  const t = useT()
  const { homes, entries } = useHomes()
  const main = homes.data === undefined ? null : mainEntry(entries)
  useEnter(main ? fleetPath(main.candidate.root) : null)

  const how = (
    <a href="#comment" className="text-[13.5px] font-medium text-accent hover:underline">
      {t.hero.how}
    </a>
  )

  if (homes.data === undefined) {
    return (
      <>
        <a href="#dossiers" className={BUTTON}>
          {t.hero.open}
        </a>
        {how}
      </>
    )
  }

  if (main === null) {
    return (
      <>
        <Link to={setupPath()} className={BUTTON}>
          {t.hero.choose} <ArrowRightIcon width="14" height="14" />
        </Link>
        {how}
      </>
    )
  }

  const { root, name } = main.candidate
  const accounts = main.recent?.accounts ?? []
  return (
    <>
      <Link to={fleetPath(root)} title={t.hero.enter} aria-keyshortcuts="Enter" className={BUTTON}>
        <span className="truncate">{t.hero.openHome(name)}</span>
        <kbd
          aria-hidden="true"
          className="grid h-5 min-w-5 shrink-0 place-content-center rounded-[5px] border border-on-accent/35 px-1 font-sans text-[11.5px]"
        >
          ↵
        </kbd>
      </Link>
      {how}
      {/* One account is the whole folder: a shortcut to it would say nothing more. */}
      {accounts.length > 1 && (
        <div className="flex basis-full flex-wrap items-center gap-x-2 gap-y-1.5 text-[12.5px] text-muted">
          {t.hero.orAccount}
          {accounts.map((account) => (
            <Link
              key={account}
              to={fleetPath(root, account)}
              title={t.hero.account(name, account)}
              className="inline-flex h-[26px] items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 font-medium text-text hover:border-accent-fill"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-fill" />
              {account}
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

/** What Zeus is for, said once and plainly, with the way in right under it. */
export const Hero = () => {
  const t = useT()
  return (
    <section className="grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-[1.05fr_1fr] lg:py-14">
      <div className="flex min-w-0 flex-col gap-6">
        <span className="w-fit rounded-full border border-line bg-panel px-3 py-1 text-[12px] text-muted">
          {t.hero.badge}
        </span>
        <h1 className="text-[34px] leading-[1.08] font-semibold tracking-tight sm:text-[46px]">
          {t.hero.title}
          <span className="block text-accent">{t.hero.titleAccent}</span>
        </h1>
        <p className="max-w-xl text-[15px] leading-relaxed text-muted">{t.hero.text}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <WayIn />
        </div>
      </div>
      <FleetArt />
    </section>
  )
}
