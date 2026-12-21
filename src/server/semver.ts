/** A release number, with the pre-release it may carry. */
export const VERSION = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/

/**
 * Whether `latest` is a later release than `installed`. The three numbers are compared in order,
 * and a pre-release comes before the release it leads to. Anything that is not a version says no:
 * « different » is not « older ».
 */
export const isNewer = (latest: string, installed: string) => {
  const a = VERSION.exec(latest.trim())
  const b = VERSION.exec(installed.trim())
  if (!a || !b) return false
  for (const index of [1, 2, 3]) {
    const difference = Number(a[index]) - Number(b[index])
    if (difference !== 0) return difference > 0
  }
  const [aPre, bPre] = [a[4], b[4]]
  if (aPre === bPre) return false
  if (aPre === undefined) return true
  if (bPre === undefined) return false
  return aPre.localeCompare(bPre, 'en', { numeric: true }) > 0
}
