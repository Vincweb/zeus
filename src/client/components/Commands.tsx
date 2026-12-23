import { fleetPath } from '../../shared/routes'
import { needsUpdate } from '../../shared/triage'
import type { HomeInfo, RepoStatus, Workspace } from '../../shared/types'
import { useT } from '../i18n'
import { answers, matchRepos } from '../palette'
import { setTheme, THEMES, useTheme } from '../theme'
import { Palette, type Command, type CommandGroup } from './Palette'
import { SyncCell } from './RepoCells'
import { Shortcuts } from './Shortcuts'
import { THEME_ICON } from './ThemeSwitch'
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  BoxIcon,
  BranchIcon,
  CopyIcon,
  DownloadIcon,
  FolderIcon,
  Kbd,
  LayersIcon,
  RefreshIcon,
  SparkIcon,
  TerminalIcon,
} from './ui'
import { COMMAND_KEY, useShortcuts } from './useShortcuts'

/** The window open over the page from the keyboard: the palette, or the list of its keys. */
export type Overlay = 'palette' | 'shortcuts' | null

/** What the palette and the keys can do to a fleet: each is a thing the page already does. */
export type FleetActions = {
  /** Opens the detail of a repository — `to` is the address of the fleet with it open. */
  open: (id: string) => void
  go: (to: string) => void
  move: (step: 1 | -1) => boolean | void
  close: () => boolean | void
  onClone: (repo: RepoStatus) => void
  onUpdate: (repo: RepoStatus) => void
  onDefaultBranch: (repo: RepoStatus) => void
  onAudit: (repo: RepoStatus) => void
  onClaude: (id: string) => void
  refresh: () => void
  terminal: () => void
  updateAll: () => void
  drive: () => void
  accounts: () => void
}

/**
 * The keyboard of a fleet: the command palette (⌘K), the single keys of the page, and the window
 * that lists them. Nothing here does anything the page has no button for — it is a second way to
 * the same actions, and an action shows only where it has something to do.
 */
export const Commands = ({
  overlay,
  onOverlay,
  root,
  workspace,
  home,
  accounts,
  has,
  repos,
  listed,
  current,
  detail,
  busy,
  late,
  terminalOpen,
  act,
}: {
  overlay: Overlay
  onOverlay: (overlay: Overlay) => void
  root: string
  workspace: string | null
  home: HomeInfo
  accounts: Workspace[]
  /** The parts of the fleet this folder has besides its repositories. */
  has: { tools: boolean; folders: boolean }
  /** Every repository of the fleet, and those in view in the order of the table. */
  repos: RepoStatus[]
  listed: RepoStatus[]
  /** The repository the keys act on, and whether its detail is the one open. */
  current: RepoStatus | null
  detail: boolean
  busy: ReadonlySet<string>
  /** How many clones « Tout mettre à jour » would bring forward — none while it runs. */
  late: number
  terminalOpen: boolean
  act: FleetActions
}) => {
  const t = useT()
  const theme = useTheme()

  useShortcuts((shortcut) => {
    switch (shortcut) {
      case 'palette':
        return onOverlay('palette')
      case 'help':
        return onOverlay('shortcuts')
      case 'search': {
        const field = document.getElementById('fleet-search')
        if (!(field instanceof HTMLInputElement)) return false
        field.focus()
        return field.select()
      }
      case 'next':
        return act.move(1)
      case 'previous':
        return act.move(-1)
      case 'open':
        if (!current || detail) return false
        return act.open(current.id)
      case 'update':
        if (!current || !needsUpdate(current) || busy.has(current.id)) return false
        return act.onUpdate(current)
      case 'terminal':
        return act.terminal()
      case 'refresh':
        return act.refresh()
      case 'close':
        return act.close()
    }
  })

  /** A repository of another account than the one in view opens on the whole fleet. */
  const reach = (repo: RepoStatus) => {
    if (workspace !== null && repo.workspace !== workspace) {
      act.go(fleetPath(root, null, { repo: repo.id }))
    } else act.open(repo.id)
  }

  /** What can be done to one repository: only what has something to do there. */
  const actionsOn = (repo: RepoStatus) => {
    const { local, remote } = repo
    const idle = !busy.has(repo.id)
    const offDefault =
      local !== null && remote.defaultBranch !== null && local.branch !== remote.defaultBranch
    const commands: (Command | false)[] = [
      needsUpdate(repo) &&
        idle && {
          id: 'update',
          icon: <ArrowDownIcon />,
          label: t.repoTable.update,
          keys: repo.id === current?.id ? 'U' : undefined,
          run: () => act.onUpdate(repo),
        },
      local === null &&
        idle && {
          id: 'clone',
          icon: <DownloadIcon />,
          label: `${t.repoTable.clone}…`,
          run: () => act.onClone(repo),
        },
      offDefault &&
        idle &&
        local.dirtyFiles === 0 && {
          id: 'default-branch',
          icon: <BranchIcon />,
          label: t.repoTable.backTo(remote.defaultBranch),
          run: () => act.onDefaultBranch(repo),
        },
      repo.auditable &&
        idle &&
        !repo.atlas?.score && {
          id: 'audit',
          label: `${t.repoTable.audit} (code-atlas)`,
          run: () => act.onAudit(repo),
        },
      local !== null && {
        id: 'claude',
        icon: <SparkIcon />,
        label: t.detail.openInClaude,
        // Its detail opens with it: that is where the answer of the app is said.
        run: () => {
          reach(repo)
          act.onClaude(repo.id)
        },
      },
      {
        id: 'github',
        icon: <ArrowUpRightIcon />,
        label: t.detail.onGitHub,
        run: () => void window.open(remote.url, '_blank', 'noopener,noreferrer'),
      },
      local !== null && {
        id: 'copy-path',
        icon: <CopyIcon />,
        label: t.palette.copyPath,
        run: () => void navigator.clipboard.writeText(local.path),
      },
    ]
    return commands.filter((command) => command !== false)
  }

  /** What can be done to the page and to the fleet as a whole. */
  const onFleet = () => {
    const say = (text: string) => ({ label: text, text })
    const commands: ((Command & { text: string }) | false)[] = [
      {
        id: 'refresh',
        icon: <RefreshIcon />,
        ...say(t.palette.refresh),
        keys: 'R',
        run: act.refresh,
      },
      late > 0 && {
        id: 'update-all',
        icon: <ArrowDownIcon />,
        ...say(t.palette.updateAll(late)),
        run: act.updateAll,
      },
      {
        id: 'terminal',
        icon: <TerminalIcon />,
        ...say(terminalOpen ? t.palette.closeTerminal : t.palette.openTerminal),
        keys: 'T',
        run: act.terminal,
      },
      accounts.length > 1 && {
        id: 'all-repos',
        icon: <LayersIcon />,
        ...say(t.palette.showAll),
        run: () => act.go(fleetPath(root)),
      },
      ...(accounts.length > 1 ? accounts : []).map((account) => ({
        id: `account-${account.login}`,
        ...say(t.palette.showAccount(account.label)),
        run: () => act.go(fleetPath(root, account.login)),
      })),
      has.tools && {
        id: 'tools',
        icon: <BoxIcon />,
        ...say(t.palette.showTools),
        run: () => act.go(fleetPath(root, workspace, { section: 'tools' })),
      },
      has.folders && {
        id: 'folders',
        icon: <FolderIcon />,
        ...say(t.palette.showFolders),
        run: () => act.go(fleetPath(root, workspace, { section: 'folders' })),
      },
      home.claude.connected && {
        id: 'drive',
        icon: <SparkIcon />,
        ...say(t.dashboard.claude),
        run: act.drive,
      },
      { id: 'accounts', ...say(t.dashboard.accounts), run: act.accounts },
      // The two themes the page is not in: the one it is in has nothing to do.
      ...THEMES.filter((one) => one !== theme).map((one) => {
        const Icon = THEME_ICON[one]
        return {
          id: `theme-${one}`,
          icon: <Icon />,
          ...say(t.palette.theme(t.theme.name[one])),
          run: () => setTheme(one),
        }
      }),
      {
        id: 'shortcuts',
        ...say(t.palette.shortcuts),
        keys: '?',
        run: () => onOverlay('shortcuts'),
      },
    ]
    return commands.filter((command) => command !== false)
  }

  /**
   * What answers what was typed: the repositories, the actions on the first of them — on the
   * current one while nothing is typed —, then what the page itself can do.
   */
  const build = (query: string): CommandGroup[] => {
    const typed = query.trim() !== ''
    // What is in view comes first; the rest of the fleet is one word away.
    const found = matchRepos(
      typed ? [...listed, ...repos.filter((one) => !listed.includes(one))] : listed,
      query,
    )
    // The first repository found is the one to act on; where none answers, what was typed may
    // be an action on the repository the page is on.
    const subject = found[0] && typed ? found[0] : current
    const offered = subject ? actionsOn(subject) : []
    const fitting =
      typed && found.length === 0
        ? offered.filter(({ label }) => typeof label === 'string' && answers(label, query))
        : offered
    return [
      {
        title: t.palette.repos,
        commands: found.map((repo) => ({
          id: `repo-${repo.id}`,
          icon: <LayersIcon />,
          label: (
            <span className="flex items-center gap-2.5">
              <span className="truncate">
                <span className="text-muted">{repo.remote.owner}/</span>
                <span className="font-semibold">{repo.remote.name}</span>
              </span>
              <SyncCell repo={repo} />
            </span>
          ),
          note: t.palette.openDetail,
          run: () => reach(repo),
        })),
      },
      {
        title: subject ? t.palette.actionsOn(subject.id) : '',
        commands: fitting.map((command) => ({ ...command, id: `on-${command.id}` })),
      },
      { title: t.palette.fleet, commands: onFleet().filter(({ text }) => answers(text, query)) },
    ]
  }

  if (overlay === 'palette') return <Palette build={build} onClose={() => onOverlay(null)} />
  if (overlay === 'shortcuts') {
    return <Shortcuts command={COMMAND_KEY} onClose={() => onOverlay(null)} />
  }
  return null
}

/** The button that opens the palette, with the keys that do the same. */
export const CommandsHint = () => <Kbd>{COMMAND_KEY}K</Kbd>
