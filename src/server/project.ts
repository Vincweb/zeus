import fs from 'fs'
import path from 'path'
import { asRecord, readJsonFile } from './json'

/**
 * All Zeus looks at in a project's own files, and the only place it does (see CLAUDE.md,
 * « Frontière »): is it an npm project, does it name a given tool, and which package manager is
 * its own. That is what placing a tool there takes. No version is read, no lockfile is opened, and
 * anything more about a project is for that project's tools to say.
 */

/** Whether a clone is a project a development dependency can be added to. */
export const isNpmProject = (dir: string) => fs.existsSync(path.join(dir, 'package.json'))

/** Whether a project names this package among its dependencies: a tool is set up there or not. */
export const dependsOn = (dir: string, dependency: string) => {
  const manifest = asRecord(readJsonFile(path.join(dir, 'package.json')))
  return ['dependencies', 'devDependencies'].some(
    (field) => asRecord(manifest?.[field])?.[dependency] !== undefined,
  )
}

export type PackageManager = 'bun' | 'pnpm' | 'yarn' | 'npm'

const LOCKFILES: [string, PackageManager][] = [
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['package-lock.json', 'npm'],
]

/**
 * The package manager a project already uses, told by the name of its lockfile: adding a
 * dependency with another one would leave a second lockfile behind. npm when nothing says
 * otherwise.
 */
export const packageManagerOf = (dir: string): PackageManager =>
  LOCKFILES.find(([file]) => fs.existsSync(path.join(dir, file)))?.[1] ?? 'npm'
