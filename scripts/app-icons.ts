// Regenerates the icons the page is installed with (src/client/public), from the mark of the
// favicon. Headless Chrome draws them, as it does the pictures of the README.
import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { pathToFileURL } from 'url'

const repo = path.resolve(import.meta.dirname, '..')
const out = path.join(repo, 'src', 'client', 'public')
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const BOLT = '<path d="M18.4 4.5 8.6 17.7h6.1l-1.4 9.8 9.9-13.4h-6.2z" fill="#f2b01e"/>'

/** The favicon as it is: the bolt on its rounded tile, the corners left transparent. */
const tile = `<rect width="32" height="32" rx="7" fill="#15171c"/>${BOLT}`

/**
 * For a platform that cuts the icon to its own shape: the tile runs to the edge, and the bolt
 * keeps to the centre, inside what every shape leaves visible.
 */
const bleed = `<rect width="32" height="32" fill="#15171c"/><g transform="translate(16 16) scale(0.8) translate(-16 -16)">${BOLT}</g>`

const ICONS = [
  { file: 'icon-192.png', size: 192, art: tile },
  { file: 'icon-512.png', size: 512, art: tile },
  { file: 'icon-maskable-512.png', size: 512, art: bleed },
  { file: 'apple-touch-icon.png', size: 180, art: bleed },
]

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-icons-'))
try {
  for (const { file, size, art } of ICONS) {
    const page = path.join(work, `${file}.html`)
    fs.writeFileSync(
      page,
      `<!doctype html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}" style="display:block">${art}</svg>`,
    )
    execFileSync(
      chrome,
      [
        '--headless=new',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--default-background-color=00000000',
        `--window-size=${size},${size}`,
        `--screenshot=${path.join(out, file)}`,
        pathToFileURL(page).href,
      ],
      { stdio: 'ignore' },
    )
    console.log(`${file} · ${size} px`)
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true })
}
