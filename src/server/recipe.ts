import type { InstallRecipe, ToolConfig } from '../shared/types'
import { ConfigError } from './errors'
import { asRecord, asString } from './json'
import { packageManagerOf, type PackageManager } from './project'

/**
 * What a recipe may name. Each is a plain name and can never start with a dash: whatever a config
 * says, it reaches the package manager as a package, never as an option.
 */
const PACKAGE = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/
const PLUGIN = /^[a-z0-9][a-z0-9._-]*@[a-z0-9][a-z0-9._-]*$/i
/** A marketplace is a GitHub repository, `owner/name`: nothing else is added on a click. */
const MARKETPLACE = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*$/i

/**
 * Reads the `install` of a tool. A string is not a recipe — it is a command to show — and gives
 * undefined; an object must be one of the known kinds, with names that are only names.
 */
export const toRecipe = (value: unknown, where: string): InstallRecipe | undefined => {
  const recipe = asRecord(value)
  if (!recipe) return undefined
  const refuse = (what: string): never => {
    throw new ConfigError(`${where}: ${what}`)
  }
  const named = (key: string, pattern: RegExp, what: string) => {
    const name = asString(recipe[key])
    if (!name || !pattern.test(name)) return refuse(`"${key}" must be ${what}`)
    return name
  }
  switch (recipe.kind) {
    case 'claude-plugin':
      return {
        kind: 'claude-plugin',
        plugin: named('plugin', PLUGIN, 'a plugin "name@marketplace"'),
        marketplace:
          recipe.marketplace === undefined
            ? undefined
            : named('marketplace', MARKETPLACE, 'a GitHub repository "account/name"'),
      }
    case 'npm-global': {
      if (recipe.from !== undefined && recipe.from !== 'npmjs') {
        return refuse('"from" can only be "npmjs"')
      }
      const name = named('package', PACKAGE, 'an npm package name')
      return recipe.from === 'npmjs'
        ? { kind: 'npm-global', package: name, from: 'npmjs' }
        : { kind: 'npm-global', package: name }
    }
    case 'dev-dependency':
      return { kind: 'dev-dependency', package: named('package', PACKAGE, 'an npm package name') }
    case 'claude-code':
      return { kind: 'claude-code' }
    default:
      return refuse('"kind" must be claude-plugin, npm-global, dev-dependency or claude-code')
  }
}

/** The public npm registry, where Zeus's own tools are published. */
export const NPMJS = 'https://registry.npmjs.org/'

/**
 * The option that sends one npm command to the public registry, for a package published there:
 * for a scoped name, that scope's registry — which `~/.npmrc` may map elsewhere — else the default
 * one. Nothing is written: it holds for this command only.
 */
export const registryArgs = (recipe: { package: string; from?: 'npmjs' }) =>
  recipe.from !== 'npmjs'
    ? []
    : recipe.package.startsWith('@')
      ? [`--${recipe.package.slice(0, recipe.package.indexOf('/'))}:registry=${NPMJS}`]
      : [`--registry=${NPMJS}`]

const ADD_DEV: Record<PackageManager, string[]> = {
  bun: ['add', '-d'],
  pnpm: ['add', '-D'],
  yarn: ['add', '-D'],
  npm: ['install', '-D'],
}

export type Step = {
  command: string
  args: string[]
  cwd: string
  /** A step whose failure does not stop the rest: adding a marketplace that is already there. */
  optional?: boolean
}

export const displayOf = ({ command, args }: Pick<Step, 'command' | 'args'>) =>
  [command, ...args].join(' ')

/**
 * The commands a recipe comes down to. `dir` is where they run: the clone for a development
 * dependency, the root for the rest. Arguments, not a command line: nothing here goes through a
 * shell.
 */
export const planInstall = (recipe: InstallRecipe, dir: string): Step[] => {
  switch (recipe.kind) {
    case 'claude-plugin':
      return [
        ...(recipe.marketplace
          ? [
              {
                command: 'claude',
                args: ['plugin', 'marketplace', 'add', recipe.marketplace],
                cwd: dir,
                optional: true,
              },
            ]
          : []),
        { command: 'claude', args: ['plugin', 'install', recipe.plugin], cwd: dir },
      ]
    case 'npm-global':
      return [
        {
          command: 'npm',
          args: ['install', '-g', recipe.package, ...registryArgs(recipe)],
          cwd: dir,
        },
      ]
    case 'dev-dependency':
      return [
        {
          command: packageManagerOf(dir),
          args: [...ADD_DEV[packageManagerOf(dir)], recipe.package],
          cwd: dir,
        },
      ]
    case 'claude-code':
      // Its installer is a script piped to a shell: shown to copy, never run from here.
      return []
  }
}

/**
 * What updating a tool comes down to: the latest release of a machine-wide package, the latest of
 * a plugin from its marketplace. Null for a development dependency: what a project depends on, and
 * in which version, is that project's business (see CLAUDE.md, « Frontière »).
 */
export const planUpdate = (recipe: InstallRecipe, dir: string): Step[] | null => {
  switch (recipe.kind) {
    case 'npm-global':
      return [
        {
          command: 'npm',
          args: ['install', '-g', `${recipe.package}@latest`, ...registryArgs(recipe)],
          cwd: dir,
        },
      ]
    case 'claude-plugin':
      return [
        // The catalog first: an update only sees what the marketplace last said.
        {
          command: 'claude',
          args: [
            'plugin',
            'marketplace',
            'update',
            recipe.plugin.slice(recipe.plugin.indexOf('@') + 1),
          ],
          cwd: dir,
          optional: true,
        },
        { command: 'claude', args: ['plugin', 'update', recipe.plugin], cwd: dir },
      ]
    case 'dev-dependency':
      return null
    case 'claude-code':
      return [{ command: 'claude', args: ['update'], cwd: dir }]
  }
}

export const previewUpdate = (recipe: InstallRecipe): string[] =>
  planUpdate(recipe, '.')?.map(displayOf) ?? []

/** A program as it is typed: a plain name, never a path and never an option. */
const COMMAND = /^[a-z0-9][a-z0-9._-]*$/i

/**
 * What « Lancer » types in a terminal, word by word. It comes from the recipe, whose names were
 * checked when the config was read — never from the free `run` text, which is only ever shown. A
 * project's tool runs through `npx`, which finds the clone's own copy; a machine-wide one by the
 * program its package puts on the PATH. Null for the rest: a plugin runs inside Claude Code.
 */
export const launchOf = (tool: ToolConfig): string[] | null => {
  const recipe = tool.install
  if (recipe?.kind === 'dev-dependency') return ['npx', recipe.package]
  const command = tool.detect?.command
  if (recipe?.kind === 'npm-global' && command !== undefined && COMMAND.test(command)) {
    return [command]
  }
  return null
}

/**
 * What « Lancer » types for a project's tool in one clone: `npx`, which finds the clone's own copy,
 * where the clone depends on it; elsewhere, the copy installed for the whole machine, by its
 * program. Null when neither is there.
 */
export const launchInClone = (tool: ToolConfig, dependsHere: boolean): string[] | null => {
  if (tool.install?.kind !== 'dev-dependency') return null
  if (dependsHere) return ['npx', tool.install.package]
  const command = tool.detect?.command
  return command !== undefined && COMMAND.test(command) ? [command] : null
}

/**
 * The words of a launch for the server, where nobody can answer a question: `npx` fetches the
 * package it lacks without asking, which the console then shows.
 */
export const headless = (words: string[]) =>
  words[0] === 'npx' && words[1] !== '--yes' ? ['npx', '--yes', ...words.slice(1)] : words

/** What a click would run, to show beforehand. A development dependency is shown in its npm form. */
export const previewInstall = (recipe: InstallRecipe): string[] =>
  recipe.kind === 'dev-dependency'
    ? [displayOf({ command: 'npm', args: [...ADD_DEV.npm, recipe.package] })]
    : planInstall(recipe, '.').map(displayOf)
