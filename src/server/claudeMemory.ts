import fs from 'fs'
import path from 'path'
import type { ClaudeMemory } from '../shared/types'
import { exec } from './exec'
import { asArray, asNumber, asRecord, asString, parseJson } from './json'
import { onPath } from './tools'
import { isNewer } from './versions'

/** The command claude-context-viewer installs; `memory` appeared in its 0.5.0. */
const COMMAND = 'claude-context-viewer'
const FIRST_WITH_MEMORY = '0.5.0'

/** It reads every project folder of `~/.claude`: a few seconds on a large one. */
const TIMEOUT_MS = 30_000

/** What a read of the memory gives: the problems of each clone, or why there are none to show. */
export type MemoryReading =
  { read: true; byPath: Map<string, ClaudeMemory> } | { read: false; warning: string | null }

/** A path as the file system knows it, so `/private/var` and `/var` meet. */
const canonical = (dir: string) => {
  try {
    return fs.realpathSync(dir)
  } catch {
    return path.resolve(dir)
  }
}

/**
 * What `claude-context-viewer memory --all --json` printed, by the directory of each project. Only
 * projects with something wrong are listed; an entry of another shape is skipped, not guessed at.
 */
export const parseMemoryReport = (stdout: string): Map<string, ClaudeMemory> | null => {
  const value = parseJson(stdout)
  if (!Array.isArray(value)) return null
  const byPath = new Map<string, ClaudeMemory>()
  for (const item of asArray(value)) {
    const entry = asRecord(item)
    const cwd = asString(entry?.cwd)
    const total = asNumber(entry?.total)
    if (!cwd || total === null || !Number.isInteger(total) || total <= 0) continue
    const kinds: Record<string, number> = {}
    for (const [kind, count] of Object.entries(asRecord(entry?.issues) ?? {})) {
      if (typeof count === 'number' && Number.isInteger(count) && count > 0)
        kinds[kind.slice(0, 40)] = count
    }
    byPath.set(canonical(cwd), {
      issues: total,
      files: asNumber(entry?.memoryFiles),
      kinds,
    })
  }
  return byPath
}

/** Whether this version of claude-context-viewer knows the `memory` command. */
export const supportsMemory = (version: string) =>
  version.trim() === FIRST_WITH_MEMORY || isNewer(version, FIRST_WITH_MEMORY)

/**
 * The health of the Claude Code memory of every project on this machine, as claude-context-viewer
 * finds it. Zeus does not check memory itself (see CLAUDE.md, « Frontière »): without the tool on
 * the PATH there is nothing to read, and nothing to say. It exits 1 when it finds something.
 */
export const readClaudeMemory = async (): Promise<MemoryReading> => {
  if (!onPath(COMMAND)) return { read: false, warning: null }
  // An older one takes `memory` for no option at all and opens its page: ask its version first.
  const version = (await exec(COMMAND, ['--version'], { timeoutMs: 5_000 })).stdout.trim()
  if (!supportsMemory(version))
    return {
      read: false,
      warning: `claude-context-viewer ${version || '?'} : la lecture de la mémoire demande la version ${FIRST_WITH_MEMORY} ou plus`,
    }
  const result = await exec(COMMAND, ['memory', '--all', '--json'], { timeoutMs: TIMEOUT_MS })
  const byPath = result.code === 0 || result.code === 1 ? parseMemoryReport(result.stdout) : null
  if (byPath) return { read: true, byPath }
  return {
    read: false,
    warning: result.timedOut
      ? 'claude-context-viewer : lecture de la mémoire trop longue, abandonnée'
      : 'claude-context-viewer : mémoire illisible',
  }
}

/** The problems found in the memory of the project at `dir`, or null when there are none. */
export const memoryOf = (reading: MemoryReading, dir: string): ClaudeMemory | null =>
  reading.read ? (reading.byPath.get(canonical(dir)) ?? null) : null
