import fs from 'fs'
import path from 'path'
import type { AtlasScore, RepoStatus, ToolConfig } from '../shared/types'
import { exec, reasonOf } from './exec'
import { isNpmProject, launchOf } from './install'
import { asArray, asNumber, asRecord, asString, parseJson } from './json'
import { dependsOn, onPath } from './tools'

/** What says code-atlas is set up in a project: its config, its state, or the dependency. */
const CONFIG = 'code-atlas.json'
const STATE = '.code-atlas'
const PACKAGE = '@vincweb/code-atlas'

/**
 * code-atlas in one clone: null when nothing of it is there; otherwise the score it recorded, when
 * it recorded one.
 */
export const readAtlas = (dir: string): { score: AtlasScore | null } | null => {
  const score = readAtlasScore(dir)
  const there =
    score !== null ||
    fs.existsSync(path.join(dir, CONFIG)) ||
    fs.existsSync(path.join(dir, STATE)) ||
    dependsOn(dir, PACKAGE)
  return there ? { score } : null
}

/** Where code-atlas keeps what it was last asked to record, in a project. */
const BASELINE = path.join(STATE, 'baseline.json')

/** A baseline is under a kilobyte; past this, the file is not one. */
const MAX_BYTES = 256 * 1024

/**
 * The score code-atlas recorded for a project: its baseline, written when someone accepted the
 * state of the code (`--update-baseline`) — a reference, not a measure taken now. Zeus only reads
 * what the tool left there, and the file may come from anyone who commits to the repository: one
 * that is missing, too large or of another shape gives no score, and no warning.
 */
export const readAtlasScore = (dir: string): AtlasScore | null => {
  try {
    const file = path.join(dir, BASELINE)
    if (fs.statSync(file).size > MAX_BYTES) return null
    const baseline = asRecord(parseJson(fs.readFileSync(file, 'utf8')))
    const scores = asRecord(baseline?.scores)
    const overall = asNumber(scores?.overall)
    if (overall === null || !Number.isFinite(overall) || overall < 0 || overall > 100) return null
    const families = asArray(scores?.families).flatMap((item) => {
      const entry = asRecord(item)
      const family = asString(entry?.family)
      const score = asNumber(entry?.score)
      return family && score !== null && Number.isFinite(score)
        ? [{ family: family.slice(0, 40), score }]
        : []
    })
    return {
      overall: Math.round(overall),
      savedAt: asString(baseline?.savedAt),
      families: families.slice(0, 12),
    }
  } catch {
    return null
  }
}

/**
 * Whether code-atlas could record a first score in a clone: none is recorded there yet, and the
 * clone is a project it reads (a `package.json`). What makes a good audit is code-atlas's call.
 */
export const isAuditable = (dir: string, atlas: { score: AtlasScore | null } | null) =>
  atlas?.score == null && isNpmProject(dir)

/**
 * What runs code-atlas in one clone, word by word: the clone's own copy where it depends on it,
 * then the program installed for the machine, then `npx`, which fetches the package — every name
 * from the tool's recipe, checked when the config was read, never from its free `run` text.
 */
export const atlasCommand = (tool: ToolConfig, dir: string): string[] | null => {
  const recipe = tool.install
  const pkg =
    recipe?.kind === 'npm-global' || recipe?.kind === 'dev-dependency' ? recipe.package : null
  if (pkg !== null && dependsOn(dir, pkg)) return ['npx', '--yes', pkg]
  const program = launchOf(tool)
  if (program?.length === 1 && program[0] !== undefined && onPath(program[0])) return program
  return pkg === null ? null : ['npx', '--yes', pkg]
}

/**
 * Asks code-atlas for the first audit of a clone: `--update-baseline --skip-commands`, what its own
 * page does at the first analysis of a project — the static rules only, no lint nor test run. It
 * writes `.code-atlas/baseline.json` in the clone, which Zeus then reads like any other; it never
 * runs where a score is already recorded, so no baseline is ever replaced from here.
 */
export const auditRepo = async (
  repo: RepoStatus,
  tool: ToolConfig,
): Promise<{ ok: boolean; message: string }> => {
  const local = repo.local
  if (!local) return { ok: false, message: 'pas encore cloné' }
  if (readAtlasScore(local.path) !== null) {
    return { ok: false, message: 'code-atlas a déjà enregistré un score ici' }
  }
  if (!isNpmProject(local.path)) {
    return { ok: false, message: 'pas de package.json : code-atlas audite un projet TypeScript' }
  }
  const words = atlasCommand(tool, local.path)
  if (!words) return { ok: false, message: `${tool.name} ne se lance pas d’ici` }
  const [command, ...args] = words
  if (command === undefined) return { ok: false, message: `${tool.name} ne se lance pas d’ici` }
  const ran = await exec(command, [...args, '--update-baseline', '--skip-commands'], {
    cwd: local.path,
    timeoutMs: 600_000,
  })
  const score = readAtlasScore(local.path)
  if (score !== null) {
    return {
      ok: true,
      message: `score ${score.overall}/100 enregistré — .code-atlas/baseline.json est à commiter`,
    }
  }
  return {
    ok: false,
    message: ran.ok ? 'code-atlas n’a pas enregistré de score' : `audit refusé : ${reasonOf(ran)}`,
  }
}
