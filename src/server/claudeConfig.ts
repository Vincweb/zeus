import os from 'os'
import path from 'path'
import type { ClaudeLink } from '../shared/types'
import { tilde } from './folders'
import { asArray, asRecord, asString, at, readJsonFile } from './json'

/** Where Claude Code keeps its own state. Read, never written. */
const claudeHome = () => process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude')

/** The installed version of a Claude Code plugin, `name@marketplace`, or null without one. */
export const pluginVersion = (plugin: string) => {
  const installed = readJsonFile(path.join(claudeHome(), 'plugins', 'installed_plugins.json'))
  const entry = asArray(at(installed, 'plugins', plugin))[0]
  return entry === undefined ? null : (asString(at(entry, 'version')) ?? 'installed')
}

/** Where Claude Code keeps its user and local MCP servers: `~/.claude.json`. Read, never written. */
const claudeJsonFile = () =>
  process.env.CLAUDE_CONFIG_DIR
    ? path.join(process.env.CLAUDE_CONFIG_DIR, '.claude.json')
    : path.join(os.homedir(), '.claude.json')

/**
 * Whether a `.mcp.json` declares a Zeus server: some command whose last word is `mcp` and that
 * names zeus somewhere — `npx @vincweb/zeus mcp`, `node Zeus/dist/cli.js mcp`.
 */
export const declaresZeus = (mcpJson: unknown) =>
  Object.values(asRecord(asRecord(mcpJson)?.mcpServers) ?? {}).some((server) => {
    const entry = asRecord(server)
    const words = [entry?.command, ...asArray(entry?.args)].filter(
      (word): word is string => typeof word === 'string',
    )
    return words[words.length - 1] === 'mcp' && words.some((word) => /zeus/i.test(word))
  })

/**
 * Where a session opened on the root finds the Zeus server: the root's own `.mcp.json` (project),
 * or `~/.claude.json` — for this folder (local), or for every folder (user). Null for nowhere.
 */
const scopeOf = (root: string, claudeJson: unknown): ClaudeLink['scope'] => {
  if (declaresZeus(readJsonFile(path.join(root, '.mcp.json')))) return 'project'
  if (declaresZeus(at(claudeJson, 'projects', root))) return 'local'
  if (declaresZeus(claudeJson)) return 'user'
  return null
}

/** The nearest folder above the root whose `.mcp.json` declares a Zeus server, or null. */
const findDeclaredAbove = (root: string): string | null => {
  let dir = root
  while (path.dirname(dir) !== dir) {
    dir = path.dirname(dir)
    if (declaresZeus(readJsonFile(path.join(dir, '.mcp.json')))) return dir
  }
  return null
}

/**
 * Whether a Claude Code session opened on the root gets the Zeus tools, and from which scope. A
 * `.mcp.json` in a folder above the root does not count: Claude Code reads the one of the folder
 * the session is opened in. That one is named apart, `declaredAbove`, because it is what a
 * `claude mcp add -s project` typed in the wrong folder leaves behind.
 */
export const readClaudeLink = (
  root: string,
  claudeJson: unknown = readJsonFile(claudeJsonFile()),
): Omit<ClaudeLink, 'connectCommand'> => {
  const scope = scopeOf(root, claudeJson)
  const above = scope === null ? findDeclaredAbove(root) : null
  return {
    connected: scope !== null,
    scope,
    declaredAbove: above === null ? null : tilde(above),
  }
}
