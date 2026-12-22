// What a release is asked for, turned into the version it ships: used by scripts/release.ts.

const PLAIN = /^(\d+)\.(\d+)\.(\d+)$/

/** The three numbers of a plain `x.y.z`, or null for anything else (a pre-release included). */
const numbers = (version: string): [number, number, number] | null => {
  const match = PLAIN.exec(version)
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null
}

/**
 * The version a release ships, from the one in package.json and what was asked: nothing keeps it
 * (the bump is already merged), `patch`, `minor` or `major` raises it, and an exact `x.y.z` is
 * taken as long as it moves forward. Throws with what is wrong otherwise.
 */
export const nextVersion = (current: string, wanted: string | undefined) => {
  const from = numbers(current)
  if (!from) throw new Error(`package.json carries ${current}, which is not a plain x.y.z`)
  if (wanted === undefined) return current
  const [major, minor, patch] = from
  if (wanted === 'major') return `${major + 1}.0.0`
  if (wanted === 'minor') return `${major}.${minor + 1}.0`
  if (wanted === 'patch') return `${major}.${minor}.${patch + 1}`
  const to = numbers(wanted)
  if (!to) throw new Error(`${wanted} is neither patch, minor, major nor a plain x.y.z`)
  const ahead = to.findIndex((value, index) => value !== from[index])
  if (ahead === -1 || (to[ahead] ?? 0) < (from[ahead] ?? 0)) {
    throw new Error(`${wanted} does not come after ${current}`)
  }
  return wanted
}

/** The same package.json with another version, every other character left as it was. */
export const withVersion = (manifest: string, current: string, next: string) => {
  const line = `"version": "${current}"`
  if (manifest.split(line).length !== 2) {
    throw new Error(`package.json does not carry ${line} exactly once`)
  }
  return manifest.replace(line, `"version": "${next}"`)
}
