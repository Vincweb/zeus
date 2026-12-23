import assert from 'node:assert/strict'
import test from 'node:test'
import { toFrench } from './serverRules'

/**
 * One sentence of each kind the server writes and the page shows. A sentence reworded on the
 * server and not here would show in English on the French page: this list is where it is caught.
 */
const SAMPLES: [string, string][] = [
  ['cloned into acme/demo', 'cloné dans acme/demo'],
  ['clone refused: fatal: repository not found', 'clone refusé : fatal: repository not found'],
  ['fetch refused: timed out', 'fetch refusé : délai dépassé'],
  ['already up to date', 'déjà à jour'],
  ['up to date — 1 commit to push', 'à jour — 1 commit à pousser'],
  ['up to date — 3 commits to push', 'à jour — 3 commits à pousser'],
  [
    'fetched — the branch has diverged (2 ahead, 1 behind), to settle by hand',
    'récupéré — la branche a divergé (2 en avance, 1 en retard), à régler à la main',
  ],
  [
    'fetched — 2 commits waiting, not applied: 1 modified file',
    'récupéré — 2 commits en attente, non appliqué : 1 fichier modifié',
  ],
  ['moved forward 4 commits', 'avancé de 4 commits'],
  [
    'not done: 2 modified or new files — commit or put them away first',
    'non fait : 2 fichiers modifiés ou nouveaux — à commiter ou ranger d’abord',
  ],
  ['on main, moved forward 1 commit', 'sur main, avancé de 1 commit'],
  ['already on main', 'déjà sur main'],
  ['on main', 'sur main'],
  ['not cloned yet — nothing to update', 'pas encore cloné — rien à mettre à jour'],
  ['installed for the whole machine', 'installé pour toute la machine'],
  [
    'added to Sites/App with pnpm — package.json and the lockfile changed, to commit there',
    'ajouté à Sites/App avec pnpm — package.json et le lockfile sont modifiés, à commiter là-bas',
  ],
  [
    '"npm install -g thing" failed: the package is not found in this machine’s npm registry',
    '« npm install -g thing » a échoué : le paquet est introuvable dans le registre npm de cette machine',
  ],
  [
    'Sites/App has 2 modified files: commit or put them away first, so the addition stays readable',
    'Sites/App a 2 fichiers modifiés : commite ou range d’abord, pour que l’ajout reste lisible',
  ],
  [
    'score 87/100 recorded — .code-atlas/baseline.json is to commit',
    'score 87/100 enregistré — .code-atlas/baseline.json est à commiter',
  ],
  ['Update of acme/app', 'Mise à jour de acme/app'],
  ['acme/app back on its default branch', 'Retour de acme/app sur sa branche par défaut'],
  ['finished (code 0)', 'terminé (code 0)'],
  ['~/Projects is already a Zeus folder', '~/Projects est déjà un dossier Zeus'],
  [
    '~/Nowhere is not a Zeus folder: no .zeus/ here or above',
    '~/Nowhere n’est pas un dossier Zeus : aucun .zeus/ ici ni au-dessus',
  ],
  [
    'GitHub: details unreadable for 3 repos (CI, PRs, last commit)',
    'GitHub : détails illisibles pour 3 repos (CI, PR, dernier commit)',
  ],
  [
    'check at least one repository — to follow nothing of acme, uncheck the account',
    'coche au moins un repo — pour ne rien suivre de acme, décoche le compte',
  ],
  [
    'GitHub did not answer: organizations unreadable: timed out',
    'GitHub n’a pas répondu : organisations illisibles : délai dépassé',
  ],
  ['relative path: Projects', 'chemin relatif : Projects'],
  [
    'acme/app is not cloned: there is no folder to open a session on',
    'acme/app n’est pas cloné : aucun dossier où ouvrir une session',
  ],
  [
    'the Claude app did not open: no application took the link (code 1)',
    'l’application Claude ne s’est pas ouverte : aucune application n’a pris le lien (code 1)',
  ],
  ['unknown API route: /api/new', 'route d’API inconnue : /api/new'],
]

test('puts each kind of server sentence into French, carrying its pieces over', () => {
  for (const [english, french] of SAMPLES) assert.equal(toFrench(english), french)
})

test('leaves a sentence it does not know as the server wrote it', () => {
  assert.equal(toFrench('fatal: not a git repository'), 'fatal: not a git repository')
})
