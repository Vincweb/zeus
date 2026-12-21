/** Where a tool applies: one repository at a time, the whole machine, or Claude Code itself. */
export type ToolScope = 'repo' | 'machine' | 'claude-plugin'

/**
 * How a click installs a tool. The kinds are fixed, and a config only ever names a package or a
 * plugin — never a command — so a `.zeus/config.json` cannot make the page run anything else.
 */
export type InstallRecipe =
  /** A Claude Code plugin, `name@marketplace`, and the GitHub repository of that marketplace. */
  | { kind: 'claude-plugin'; plugin: string; marketplace?: string }
  /**
   * A command-line tool installed for the whole machine. `from: 'npmjs'`: published on the public
   * npm registry, and taken from there whatever `~/.npmrc` maps its scope to — a scope often points
   * at a private registry for other packages of the same name.
   */
  | { kind: 'npm-global'; package: string; from?: 'npmjs' }
  /** A development dependency, added to one clone with that clone's own package manager. */
  | { kind: 'dev-dependency'; package: string }
  /**
   * Claude Code itself: installed with its own installer, shown to copy; updated with
   * `claude update`. Never launched from Zeus: « Piloter avec Claude » invites it, in the app.
   */
  | { kind: 'claude-code' }

export type ToolConfig = {
  id: string
  name: string
  description: string
  url?: string
  scope: ToolScope
  /** The command that runs it, shown to copy. */
  run?: string
  /** How a click installs it. */
  install?: InstallRecipe
  /** A command to copy, for a tool no recipe covers. */
  installHint?: string
  detect?: {
    /** Scope `repo`: a clone that holds one of these files has the tool set up. */
    files?: string[]
    /** Scope `repo`: a dependency of the clone's package.json. */
    dependency?: string
    /** Scope `claude-plugin`: the key in Claude Code's installed plugins, `name@marketplace`. */
    plugin?: string
    /** A program to find on the PATH: the tool itself for scope `machine`; for scope `repo`, a copy installed for the whole machine. */
    command?: string
  }
}

export type ToolStatus = ToolConfig & {
  /** Null when nothing can tell: a tool fetched on demand leaves no trace to look for. */
  installed: boolean | null
  version: string | null
  /** Scope `repo`: the ids of the followed repositories whose clone has it. */
  repos: string[]
  /**
   * What a click on « Installer » runs, shown before it is run. For a development dependency the
   * program depends on the clone: this is the npm form, and the clone's own manager is used.
   */
  installCommands: string[]
  /** Scope `repo`: the ids of the clones it can be installed in — npm projects that lack it. */
  installable: string[]
  /**
   * Scope `repo`, with a `detect.command`: whether the tool is also installed for the whole machine,
   * its program on the PATH. Null when nothing says.
   */
  global: boolean | null
  /**
   * Scope `repo`: the clones « Lancer » can start it in — those that depend on it, and, when it is
   * installed for the whole machine, any where it is in place. A config file alone is not enough.
   */
  runnable: string[]
  /**
   * What « Lancer » types in a terminal, derived from the recipe — never the free `run` of a
   * config, which is only shown to copy. Null when no fixed form covers the tool.
   */
  launch: string | null
  /** What « Mettre à jour » runs, shown before it is run. Empty when the tool has no such step. */
  updateCommands: string[]
}

/** How an installed tool compares with its latest release. Read apart from the status: it asks npm and GitHub. */
export type ToolVersion = {
  installed: string | null
  /** Null when the registry or GitHub did not say. */
  latest: string | null
  /** A later release than the installed one exists. */
  outdated: boolean
}

/** How to get the latest Zeus, by the way this one runs. */
export type ZeusUpgrade = {
  /** `npm`: the command installs it, and Zeus is started again after; `npx`: the command is that start. */
  via: 'npm' | 'npx'
  command: string
}

/**
 * How the Zeus that answers compares with its latest release on npm. A server keeps the version it
 * started with: a later release shows only once Zeus is started again.
 */
export type ZeusVersion = {
  installed: string
  latest: string
  outdated: boolean
  /**
   * Worked out only when a later release exists. Null when Zeus runs from a folder of its own —
   * its sources, a build — or was installed by other means than npm: then nothing here can say how.
   */
  upgrade: ZeusUpgrade | null
}

/** One command of an installation, as it was run and how it ended. */
export type InstallStep = { command: string; ok: boolean; output: string }

export type InstallResult = {
  tool: string
  repo: string | null
  ok: boolean
  steps: InstallStep[]
  /** One line for the page, in French. */
  message: string
}
