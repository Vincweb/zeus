// Cuts a release: `pnpm release [patch|minor|major|x.y.z] [--dry-run] [--no-check]`.
//
// From a clean `main` level with GitHub: raises the version when asked, commits it, tags it and
// pushes the commit and the tag in one go. The tag is what publishes — the GitHub Release, then
// npm — in .github/workflows/release.yml. With no version asked, the one package.json already
// carries is tagged: the bump came with a pull request.
import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { nextVersion, withVersion } from './version'

const repo = path.resolve(import.meta.dirname, '..')
const manifestFile = path.join(repo, 'package.json')

const argv = process.argv.slice(2)
const dryRun = argv.includes('--dry-run')
const check = !argv.includes('--no-check')
const [wanted] = argv.filter((arg) => !arg.startsWith('-'))

const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim()

/** A step the release makes, shown instead of run with --dry-run. */
const run = (command: string, args: string[]) => {
  console.log(`${dryRun ? '·' : '$'} ${[command, ...args].join(' ')}`)
  if (!dryRun) execFileSync(command, args, { cwd: repo, stdio: 'inherit' })
}

const release = () => {
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
  if (branch !== 'main') throw new Error(`a release is cut from main, and this is ${branch}`)
  if (git('status', '--porcelain') !== '') {
    throw new Error('the working tree has changes: commit or set them aside first')
  }
  git('fetch', '--tags', 'origin', 'main')
  if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) {
    throw new Error('main is not level with origin/main: pull or push first')
  }

  const manifest = fs.readFileSync(manifestFile, 'utf8')
  const parsed: unknown = JSON.parse(manifest)
  const current =
    parsed &&
    typeof parsed === 'object' &&
    'version' in parsed &&
    typeof parsed.version === 'string'
      ? parsed.version
      : ''
  const version = nextVersion(current, wanted)
  const tag = `v${version}`
  if (git('tag', '--list', tag) !== '') {
    throw new Error(
      wanted === undefined
        ? `${tag} is already released: say patch, minor or major to raise the version`
        : `the tag ${tag} already exists`,
    )
  }

  console.log(
    `${dryRun ? 'Would release' : 'Releasing'} ${tag}${version === current ? '' : ` (from ${current})`}`,
  )
  if (check) {
    run('pnpm', ['check'])
    run('pnpm', ['format:check'])
  }
  if (version !== current) {
    console.log(`${dryRun ? '·' : '$'} package.json: ${current} → ${version}`)
    if (!dryRun) fs.writeFileSync(manifestFile, withVersion(manifest, current, version))
    run('git', ['commit', '--quiet', '--message', `chore(release): ${tag}`, '--', 'package.json'])
  }
  run('git', ['tag', '--annotate', tag, '--message', tag])
  // Both or neither: a tag on GitHub without its commit on main would publish from nowhere.
  run('git', ['push', '--atomic', 'origin', 'main', tag])

  if (!dryRun) {
    console.log(
      `✓ ${tag} is on its way: https://github.com/Vincweb/zeus/actions/workflows/release.yml`,
    )
  }
}

try {
  release()
} catch (error) {
  console.error(`✗ ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
