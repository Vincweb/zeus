import fs from 'fs'
import path from 'path'
import type { RepoStatus, ToolConfig, ToolStatus } from '../shared/types'
import { pluginVersion } from './claudeConfig'
import { onPath } from './exec'
import { dependsOn, isNpmProject } from './project'
import { launchOf, previewInstall, previewUpdate } from './recipe'

/** Whether one clone carries what the tool leaves behind: a config file, or a dependency. */
const isSetUpIn = (dir: string, detect: NonNullable<ToolConfig['detect']>) =>
  (detect.files ?? []).some((file) => fs.existsSync(path.join(dir, file))) ||
  (detect.dependency !== undefined && dependsOn(dir, detect.dependency))

/**
 * Where each tool stands. Detection only reads what is already on disk; a tool fetched on demand
 * (`npx …`) leaves nothing to find, and says so with `installed: null`.
 */
export const readTools = (tools: ToolConfig[], repos: RepoStatus[]): ToolStatus[] =>
  tools.map((tool): ToolStatus => {
    const installCommands = tool.install ? previewInstall(tool.install) : []
    const blank = {
      ...tool,
      version: null,
      repos: [],
      installCommands,
      installable: [],
      global: null,
      runnable: [],
      launch: launchOf(tool)?.join(' ') ?? null,
      updateCommands: tool.install ? previewUpdate(tool.install) : [],
    }
    if (tool.scope === 'claude-plugin') {
      const version = tool.detect?.plugin ? pluginVersion(tool.detect.plugin) : null
      return { ...blank, installed: tool.detect?.plugin ? version !== null : null, version }
    }
    if (tool.scope === 'repo' && tool.detect) {
      const detect = tool.detect
      const cloned = repos.filter((repo) => repo.local !== null)
      const equipped = cloned.filter((repo) => repo.local && isSetUpIn(repo.local.path, detect))
      const has = new Set(equipped.map((repo) => repo.id))
      const global = detect.command ? onPath(detect.command) : null
      return {
        ...blank,
        installed: equipped.length > 0,
        repos: equipped.map((repo) => repo.id),
        global,
        runnable: equipped
          .filter(
            (repo) =>
              global === true ||
              (detect.dependency !== undefined &&
                repo.local !== null &&
                dependsOn(repo.local.path, detect.dependency)),
          )
          .map((repo) => repo.id),
        // Where a click could put it: an npm project that does not have it yet.
        installable:
          tool.install?.kind === 'dev-dependency'
            ? cloned
                .filter((repo) => !has.has(repo.id) && repo.local && isNpmProject(repo.local.path))
                .map((repo) => repo.id)
            : [],
      }
    }
    if (tool.scope === 'machine' && tool.detect?.command) {
      return { ...blank, installed: onPath(tool.detect.command) }
    }
    return { ...blank, installed: null }
  })
