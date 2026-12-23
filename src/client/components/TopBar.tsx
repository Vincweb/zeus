import type { FleetSection } from '../../shared/routes'
import { clock } from '../format'
import { useT } from '../i18n'
import { CommandsHint } from './Commands'
import { Button, RefreshIcon, SearchIcon, SparkIcon } from './ui'
import type { Bulk } from './useRepoActions'

/**
 * The top of a fleet's page: the search that narrows its repositories, the way into the command
 * palette, when the fleet was read, and what acts on the whole of it.
 */
export const TopBar = ({
  section,
  search,
  onSearch,
  generatedAt,
  bulk,
  refreshing,
  claude,
  onRefresh,
  onClaude,
  onCommands,
}: {
  section: FleetSection
  search: string
  onSearch: (search: string) => void
  generatedAt: string
  bulk: Bulk | null
  refreshing: boolean
  /** A Claude Code session opened here sees the fleet: driving it from Claude is offered. */
  claude: boolean
  onRefresh: () => void
  onClaude: () => void
  /** Opens the command palette. */
  onCommands: () => void
}) => {
  const t = useT()
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {/* The search narrows the table: beside the tools or the other folders it has nothing to do. */}
      {section === 'repos' && (
        <label className="relative block min-w-0 flex-1 basis-56 sm:max-w-md">
          <span className="sr-only">{t.dashboard.search}</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-faint" />
          <input
            id="fleet-search"
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder={t.dashboard.searchPlaceholder}
            className="h-8 w-full rounded-md border border-line bg-panel pr-2 pl-8 text-[12.5px] text-text placeholder:text-faint"
          />
        </label>
      )}
      <Button id="open-commands" onClick={onCommands} title={t.palette.openTitle} className="h-8">
        {t.palette.open}
        <CommandsHint />
      </Button>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <span className="text-[12px] text-faint" aria-live="polite">
          {bulk
            ? `${bulk.label === 'update' ? t.dashboard.bulkUpdate : t.dashboard.bulkClone} ${bulk.done}/${bulk.total}…`
            : t.dashboard.readAt(clock(generatedAt))}
        </span>
        <Button busy={refreshing} onClick={onRefresh}>
          {!refreshing && <RefreshIcon />}
          {t.dashboard.refresh}
        </Button>
        {claude && (
          <Button variant="primary" onClick={onClaude} title={t.dashboard.claudeTitle}>
            <SparkIcon />
            {t.dashboard.claude}
          </Button>
        )}
      </div>
    </header>
  )
}
