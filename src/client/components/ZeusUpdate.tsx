import { useState } from 'react'
import type { ZeusVersion } from '../../shared/types'
import { CloseIcon, Command } from './ui'
import { useT, type Strings } from '../i18n'

/** The notes of one release, on GitHub. */
export const releaseNotes = (version: string) =>
  `https://github.com/Vincweb/zeus/releases/tag/v${version}`

/** The release whose notice was closed in this browser. */
const KEY = 'zeus.update-set-aside'

/** A convenience, nothing more: storage may be refused, and the notice then comes back. */
const readSetAside = (): string | null => {
  try {
    return window.localStorage.getItem(KEY)
  } catch {
    return null
  }
}

const rememberSetAside = (version: string) => {
  try {
    window.localStorage.setItem(KEY, version)
  } catch {
    // Closed for this page only.
  }
}

/** What to do around the command, by the way this Zeus runs. */
const stepsByVia = (t: Strings) => ({
  npm: { before: t.zeusUpdate.npmBefore, after: t.zeusUpdate.npmAfter as string | null },
  npx: { before: t.zeusUpdate.npxBefore, after: null },
  unknown: { before: t.zeusUpdate.unknownBefore, after: null },
})

/**
 * A later Zeus is published on npm: which one, and how to take it. Zeus never replaces itself — the
 * server runs the version it started with, so the command is shown, to copy, and the notice goes
 * once Zeus is started again. Closed, it stays away until the next release.
 */
export const ZeusUpdate = ({ zeus }: { zeus: ZeusVersion | null }) => {
  const t = useT()
  const [closedFor, setClosedFor] = useState(readSetAside)
  if (!zeus?.outdated || closedFor === zeus.latest) return null
  const steps = stepsByVia(t)[zeus.upgrade?.via ?? 'unknown']
  const close = () => {
    rememberSetAside(zeus.latest)
    setClosedFor(zeus.latest)
  }
  return (
    <section
      aria-label={t.zeusUpdate.label}
      className="mt-4 flex items-start gap-3 rounded-xl border border-info/40 bg-info-soft px-4 py-3 text-[12.5px]"
    >
      <div className="min-w-0 flex-1">
        <p className="text-text">
          <span className="font-semibold">{t.zeusUpdate.released(zeus.latest)}</span>
          {t.zeusUpdate.runsOn(zeus.installed)}{' '}
          <a
            href={releaseNotes(zeus.latest)}
            target="_blank"
            rel="noreferrer"
            className="text-info hover:underline"
          >
            {t.zeusUpdate.notes}
          </a>
        </p>
        <p className="mt-1 text-muted">{steps.before}</p>
        {zeus.upgrade && <Command command={zeus.upgrade.command} />}
        {steps.after && <p className="mt-1.5 text-muted">{steps.after}</p>}
      </div>
      <button
        type="button"
        onClick={close}
        title={t.zeusUpdate.hide}
        aria-label={t.zeusUpdate.hide}
        className="-mt-0.5 -mr-1.5 grid size-6 shrink-0 place-content-center rounded-md text-muted hover:bg-line-soft hover:text-text"
      >
        <CloseIcon width="12" height="12" />
      </button>
    </section>
  )
}
