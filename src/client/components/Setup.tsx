import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeferredValue, useState, type ReactNode } from 'react'
import type { MachineCheck, Owner } from '../../shared/types'
import { WELCOME_PATH, fleetPath } from '../../shared/routes'
import { createHome, fetchHomes, fetchMachine, fetchOwners, fetchTarget } from '../api'
import { plural } from '../format'
import { navigate } from '../router'
import { currentT, useT } from '../i18n'
import { serverText } from '../i18n/server'
import {
  Badge,
  BoltIcon,
  Button,
  CheckIcon,
  Command,
  CrossIcon,
  DownloadIcon,
  Link,
  RefreshIcon,
  Spinner,
  cx,
} from './ui'

const messageOf = (reason: unknown) =>
  reason instanceof Error ? reason.message : currentT().setup.requestFailed

/** One numbered stage of the set-up, with what it has to say and whether it is settled. */
const Step = ({
  index,
  title,
  done,
  muted = false,
  children,
}: {
  index: number
  title: string
  done: boolean
  /** A stage that cannot be worked on yet, because an earlier one is not settled. */
  muted?: boolean
  children: ReactNode
}) => (
  <section
    aria-labelledby={`step-${index}`}
    className={cx('rounded-xl border border-line bg-panel p-5 shadow-card', muted && 'opacity-55')}
  >
    <div className="flex items-center gap-3">
      <span
        className={cx(
          'grid size-7 shrink-0 place-content-center rounded-full text-[13px] font-semibold',
          done ? 'bg-ok-soft text-ok' : 'bg-accent-fill text-on-accent',
        )}
      >
        {done ? <CheckIcon /> : index}
      </span>
      <h2 id={`step-${index}`} className="text-[15px] font-semibold tracking-tight">
        {title}
      </h2>
    </div>
    <div className="mt-3 sm:pl-10">{children}</div>
  </section>
)

/** One thing the machine has or lacks, and what to do when it lacks it. */
const Check = ({
  ok,
  label,
  detail,
  children,
}: {
  ok: boolean
  label: string
  detail: string
  children?: ReactNode
}) => (
  <li className="py-2">
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span
        className={cx(
          'grid size-5 shrink-0 place-content-center rounded-full',
          ok ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger',
        )}
      >
        {ok ? <CheckIcon width="11" height="11" /> : <CrossIcon width="11" height="11" />}
      </span>
      <span className="text-[13px] font-medium">{label}</span>
      <span className="text-[12.5px] text-muted">{detail}</span>
    </div>
    {!ok && children && <div className="mt-1.5 sm:pl-[30px]">{children}</div>}
  </li>
)

const installHint = (platform: string, tool: 'git' | 'gh') =>
  platform === 'darwin'
    ? `brew install ${tool}`
    : tool === 'gh'
      ? currentT().setup.seeGh
      : currentT().setup.seeGit

const Machine = ({ machine }: { machine: MachineCheck }) => {
  const t = useT()
  return (
    <ul className="m-0 list-none divide-y divide-line-soft p-0">
      <Check
        ok={machine.git.ok}
        label="git"
        detail={machine.git.ok ? t.setup.version(machine.git.version) : t.setup.notFound}
      >
        <Command command={installHint(machine.platform, 'git')} />
      </Check>
      <Check
        ok={machine.gh.ok}
        label="GitHub CLI (gh)"
        detail={machine.gh.ok ? t.setup.version(machine.gh.version) : t.setup.ghNotFound}
      >
        <Command command={installHint(machine.platform, 'gh')} />
      </Check>
      <Check
        ok={machine.login !== null}
        label={t.setup.account}
        detail={
          machine.login !== null
            ? t.setup.signedInAs(machine.login)
            : machine.gh.ok
              ? t.setup.notSignedIn
              : t.setup.checkOnceGh
        }
      >
        {machine.gh.ok && (
          <>
            <p className="text-[12.5px] text-muted">{t.setup.loginHelp}</p>
            <Command command="gh auth login" />
            {machine.loginError && (
              <p className="mt-1.5 text-[11.5px] text-faint">
                {t.setup.ghSays} <span className="font-mono">{machine.loginError}</span>
              </p>
            )}
          </>
        )}
      </Check>
      <li className="flex flex-wrap items-center gap-x-2.5 gap-y-1 py-2">
        <span className="grid size-5 shrink-0 place-content-center rounded-full bg-info-soft text-info">
          <DownloadIcon width="11" height="11" />
        </span>
        <span className="text-[13px] font-medium">{t.setup.clones}</span>
        <span className="text-[12.5px] text-muted">
          {machine.ssh ? t.setup.ssh : t.setup.https}
        </span>
      </li>
    </ul>
  )
}

/**
 * Setting Zeus up, on a machine that may never have seen it. There is one thing to choose — the
 * parent folder of the projects — and nothing to list: the accounts come from `gh`, the
 * repositories from GitHub, the clones from a scan. Nothing is created before the last button.
 */
export const Setup = ({ dir: asked }: { dir: string }) => {
  const t = useT()
  const queryClient = useQueryClient()
  const machine = useQuery({ queryKey: ['machine'], queryFn: fetchMachine })
  const ready = machine.data?.git.ok === true && machine.data.login !== null

  const owners = useQuery({ queryKey: ['owners'], queryFn: fetchOwners, enabled: ready })
  const here = useQuery({ queryKey: ['homes', ''], queryFn: () => fetchHomes([]) })

  // Until a folder is typed, the one Zeus was started in stands: it is where the command was run.
  const [typed, setDir] = useState<string | null>(asked === '' ? null : asked)
  const dir = typed ?? here.data?.here.dir ?? ''
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set())
  const [working, setWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deferredDir = useDeferredValue(dir.trim())
  const target = useQuery({
    queryKey: ['target', deferredDir],
    queryFn: () => fetchTarget(deferredDir),
    enabled: deferredDir !== '',
    placeholderData: (previous) => previous,
  })

  const list: Owner[] = owners.data?.owners ?? []
  const toggle = (login: string) => {
    const next = new Set(left)
    if (next.has(login)) next.delete(login)
    else next.add(login)
    setLeft(next)
  }

  const place = target.data
  const taken = place !== undefined && (place.isHome || place.insideHome !== null)
  const canCreate = ready && place !== undefined && !taken && dir.trim() !== '' && !working

  const create = async () => {
    setWorking(true)
    setError(null)
    try {
      const created = await createHome({ dir: dir.trim(), hidden: [...left] })
      await queryClient.invalidateQueries({ queryKey: ['homes'] })
      navigate(fleetPath(created.root))
    } catch (reason) {
      setError(messageOf(reason))
      setWorking(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-5 pb-12 sm:px-8">
      <header className="flex items-center gap-3 py-5">
        <Link
          to={WELCOME_PATH}
          aria-label={t.setup.home}
          className="grid size-8 place-content-center rounded-lg bg-text text-accent-fill"
        >
          <BoltIcon width="18" height="18" />
        </Link>
        <span className="text-[16px] font-semibold tracking-tight">Zeus</span>
        <Link to={WELCOME_PATH} className="ml-auto text-[12.5px] text-accent hover:underline">
          {t.setup.back}
        </Link>
      </header>

      <div className="pt-4 pb-6">
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{t.setup.title}</h1>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-relaxed text-muted">{t.setup.intro}</p>
      </div>

      <div className="flex flex-col gap-3">
        <Step index={1} title={t.setup.machineStep} done={ready}>
          {machine.isPending ? (
            <div className="flex items-center gap-2 text-muted">
              <Spinner /> {t.setup.checking}
            </div>
          ) : machine.isError ? (
            <p role="alert" className="text-[13px] text-danger">
              {machine.error.message}
            </p>
          ) : (
            <>
              <Machine machine={machine.data} />
              <Button
                className="mt-2"
                busy={machine.isFetching}
                onClick={() => void machine.refetch()}
              >
                {!machine.isFetching && <RefreshIcon />}
                {t.setup.recheck}
              </Button>
            </>
          )}
        </Step>

        <Step
          index={2}
          title={t.setup.folderStep}
          done={ready && place !== undefined && !taken}
          muted={!ready}
        >
          <label htmlFor="setup-dir" className="text-[12px] font-medium text-muted">
            {t.setup.folderLabel}
          </label>
          <input
            id="setup-dir"
            value={dir}
            onChange={(event) => setDir(event.target.value)}
            placeholder={t.setup.folderPlaceholder}
            spellCheck={false}
            autoComplete="off"
            className="mt-1 h-8 w-full rounded-md border border-line bg-panel px-2.5 font-mono text-[12.5px] text-text placeholder:text-faint"
          />
          <p className="mt-1.5 text-[12.5px] break-words text-muted" aria-live="polite">
            {place === undefined ? (
              t.setup.folderDefault
            ) : place.isHome ? (
              <>
                {t.setup.alreadyFollowed}{' '}
                <Link to={fleetPath(place.dir)} className="font-medium text-accent hover:underline">
                  {t.setup.openIt}
                </Link>
              </>
            ) : place.insideHome !== null ? (
              <>
                {t.setup.insideFleet}{' '}
                <Link
                  to={fleetPath(place.insideHome)}
                  className="font-medium text-accent hover:underline"
                >
                  {t.setup.openThat}
                </Link>
              </>
            ) : !place.exists ? (
              t.setup.willCreate(place.label)
            ) : place.clones > 0 ? (
              t.setup.found(
                plural(place.clones, t.setup.gitFound, t.setup.gitFoundMany),
                place.label,
              )
            ) : (
              t.setup.empty(place.label)
            )}
          </p>
        </Step>

        <Step index={3} title={t.setup.accountsStep} done={ready && list.length > 0} muted={!ready}>
          {!ready ? (
            <p className="text-[13px] text-muted">{t.setup.accountsLater}</p>
          ) : owners.isPending ? (
            <div className="flex items-center gap-2 text-muted">
              <Spinner /> {t.setup.readingAccounts}
            </div>
          ) : owners.isError || list.length === 0 ? (
            <p role="alert" className="text-[13px] text-danger">
              {owners.error?.message ??
                (owners.data?.error ? serverText(owners.data.error) : t.setup.noAccount)}
            </p>
          ) : (
            <>
              <p className="text-[12.5px] text-muted">{t.setup.accountsHelp}</p>
              <ul className="m-0 mt-2.5 flex list-none flex-col gap-1.5 p-0">
                {list.map((owner) => (
                  <li key={owner.login}>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line px-3 py-2 hover:bg-raised">
                      <input
                        type="checkbox"
                        checked={!left.has(owner.login)}
                        onChange={() => toggle(owner.login)}
                        className="size-4 accent-[var(--color-accent-fill)]"
                      />
                      <span className="text-[13.5px] font-medium">{owner.login}</span>
                      <Badge>
                        {owner.kind === 'user' ? t.setup.yourAccount : t.setup.organization}
                      </Badge>
                    </label>
                  </li>
                ))}
              </ul>
              {owners.data?.error && (
                <p className="mt-2 text-[12px] text-warn">{serverText(owners.data.error)}</p>
              )}
            </>
          )}
        </Step>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-danger/40 bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            variant="primary"
            className="h-9 px-4 text-[13.5px]"
            disabled={!canCreate}
            busy={working}
            onClick={() => void create()}
          >
            {t.setup.follow}
          </Button>
          <span className="text-[12.5px] text-muted">
            {canCreate
              ? t.setup.willDo(place?.label)
              : !ready
                ? t.setup.stepOneLeft
                : taken
                  ? t.setup.takenHint
                  : t.setup.giveFolder}
          </span>
        </div>
      </div>
    </div>
  )
}
