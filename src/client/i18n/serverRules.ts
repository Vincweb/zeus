/**
 * The server speaks English — to the terminal, to an agent, to this page. These lines put what the
 * page shows of it back into French: an exact sentence, or a pattern whose pieces (a path, a name,
 * a count, what git said) are carried over as they are. A sentence with no line here shows as the
 * server wrote it. Kept apart from the page's state, so the tests can read it.
 */
type Rule = [RegExp, (...parts: string[]) => string]

const s = (count: string, one: string, many: string) => `${count} ${Number(count) > 1 ? many : one}`

const RULES: Rule[] = [
  // Actions on a clone (actions.ts)
  [/^the folder (.+) already exists$/, (dir) => `le dossier ${dir} existe déjà`],
  [/^cloned into (.+)$/, (dir) => `cloné dans ${dir}`],
  [/^clone refused: (.*)$/s, (why) => `clone refusé : ${again(why)}`],
  [/^fetch refused: (.*)$/s, (why) => `fetch refusé : ${again(why)}`],
  [/^git status failed after the fetch$/, () => 'git status a échoué après le fetch'],
  [/^git status failed$/, () => 'git status a échoué'],
  [
    /^fetched — the current branch tracks no remote branch$/,
    () => 'récupéré — la branche courante ne suit aucune branche distante',
  ],
  [
    /^up to date — (\d+) commits? to push$/,
    (n) => `à jour — ${s(n, 'commit', 'commits')} à pousser`,
  ],
  [/^already up to date$/, () => 'déjà à jour'],
  [
    /^fetched — the branch has diverged \((\d+) ahead, (\d+) behind\), to settle by hand$/,
    (ahead, behind) =>
      `récupéré — la branche a divergé (${ahead} en avance, ${behind} en retard), à régler à la main`,
  ],
  [
    /^fetched — (\d+) commits? waiting, not applied: (\d+) modified files?$/,
    (late, files) =>
      `récupéré — ${s(late, 'commit', 'commits')} en attente, non appliqué : ${s(files, 'fichier modifié', 'fichiers modifiés')}`,
  ],
  [/^moved forward (\d+) commits?$/, (n) => `avancé de ${s(n, 'commit', 'commits')}`],
  [/^fast-forward refused: (.*)$/s, (why) => `avance rapide refusée : ${again(why)}`],
  [/^already cloned in (.+)$/, (dir) => `déjà cloné dans ${dir}`],
  [/^destination folder refused: (.*)$/, (dir) => `dossier de destination refusé : ${dir}`],
  [/^destination outside the parent folder$/, () => 'destination hors du dossier parent'],
  [/^folder could not be created: (.*)$/s, (why) => `dossier impossible à créer : ${again(why)}`],
  [
    /^not done: (\d+) modified or new files? — commit or put them away first$/,
    (n) =>
      `non fait : ${s(n, 'fichier modifié ou nouveau', 'fichiers modifiés ou nouveaux')} — à commiter ou ranger d’abord`,
  ],
  [
    /^default branch unknown: neither GitHub nor the clone names it$/,
    () => 'branche par défaut inconnue : ni GitHub ni le clone ne la disent',
  ],
  [/^branch name refused: (.*)$/, (branch) => `nom de branche refusé : ${branch}`],
  [/^already on (.+)$/, (branch) => `déjà sur ${branch}`],
  [
    /^switch to (.+?) refused: (.*)$/s,
    (branch, why) => `passage sur ${branch} refusé : ${again(why)}`,
  ],
  [
    /^on (.+?), moved forward (\d+) commits?$/,
    (branch, n) => `sur ${branch}, avancé de ${s(n, 'commit', 'commits')}`,
  ],
  [
    /^on (.+?) — fast-forward refused: (.*)$/s,
    (branch, why) => `sur ${branch} — avance rapide refusée : ${again(why)}`,
  ],
  [/^on (.+)$/, (branch) => `sur ${branch}`],
  [/^not cloned yet — nothing to update$/, () => 'pas encore cloné — rien à mettre à jour'],
  [/^not cloned yet$/, () => 'pas encore cloné'],
  [/^timed out$/, () => 'délai dépassé'],
  [/^command not found$/, () => 'commande introuvable'],
  [/^exit code (.+)$/, (code) => `code de sortie ${code}`],
  [/^unknown error$/, () => 'erreur inconnue'],
  [/^failed$/, () => 'échec'],
  [/^stopped$/, () => 'arrêté'],
  [/^finished \((.+)\)$/, (how) => `terminé (${how})`],

  // Installing a tool (install.ts)
  [
    /^updated — restart Claude Code to load it$/,
    () => 'mis à jour — redémarre Claude Code pour le charger',
  ],
  [/^updated for the whole machine$/, () => 'mis à jour pour toute la machine'],
  [
    /^up to date — the next Claude Code sessions take this version$/,
    () => 'à jour — les prochaines sessions de Claude Code prennent cette version',
  ],
  [
    /^installed — restart Claude Code to load it$/,
    () => 'installé — redémarre Claude Code pour le charger',
  ],
  [/^installed for the whole machine$/, () => 'installé pour toute la machine'],
  [/^installed$/, () => 'installé'],
  [
    /^added to (.+?) with (\S+) — package\.json and the lockfile changed, to commit there$/,
    (where, manager) =>
      `ajouté à ${where} avec ${manager} — package.json et le lockfile sont modifiés, à commiter là-bas`,
  ],
  [
    /^the package is not found on (.+?), the registry this machine asks for it \(see ~\/\.npmrc\) — it may be published on another one$/,
    (host) =>
      `le paquet est introuvable sur ${host}, le registre que cette machine interroge pour lui (voir ~/.npmrc) — il est peut-être publié sur un autre`,
  ],
  [
    /^the package is not found in this machine’s npm registry$/,
    () => 'le paquet est introuvable dans le registre npm de cette machine',
  ],
  [
    /^this tool has no install recipe: its command is to copy$/,
    () => 'cet outil n’a pas de recette d’installation : sa commande est à copier',
  ],
  [
    /^a project tool is updated in the project, with its other dependencies$/,
    () => 'un outil de projet se met à jour dans le projet, avec ses autres dépendances',
  ],
  [
    /^Claude Code installs with its own installer: its command is to copy$/,
    () => 'Claude Code s’installe avec son propre installeur : sa commande est à copier',
  ],
  [
    /^pick the cloned repository to install it in$/,
    () => 'choisis le repo cloné dans lequel l’installer',
  ],
  [
    /^(.+) has no package\.json: it is not an npm project$/,
    (dir) => `${dir} n’a pas de package.json : ce n’est pas un projet npm`,
  ],
  [
    /^(.+) has (\d+) modified files?: commit or put them away first, so the addition stays readable$/,
    (dir, n) =>
      `${dir} a ${s(n, 'fichier modifié', 'fichiers modifiés')} : commite ou range d’abord, pour que l’ajout reste lisible`,
  ],
  [
    /^(.+) is not found on this machine$/,
    (command) => `${command} est introuvable sur cette machine`,
  ],
  [/^"(.+)" failed: (.*)$/s, (command, hint) => `« ${command} » a échoué : ${again(hint)}`],
  [/^"(.+)" failed$/, (command) => `« ${command} » a échoué`],

  // code-atlas (atlas.ts)
  [
    /^code-atlas has already recorded a score here$/,
    () => 'code-atlas a déjà enregistré un score ici',
  ],
  [
    /^no package\.json: code-atlas audits a TypeScript project$/,
    () => 'pas de package.json : code-atlas audite un projet TypeScript',
  ],
  [/^(.+) cannot be run from here$/, (tool) => `${tool} ne se lance pas d’ici`],
  [
    /^score (\d+)\/100 recorded — \.code-atlas\/baseline\.json is to commit$/,
    (score) => `score ${score}/100 enregistré — .code-atlas/baseline.json est à commiter`,
  ],
  [/^code-atlas recorded no score$/, () => 'code-atlas n’a pas enregistré de score'],
  [/^audit refused: (.*)$/s, (why) => `audit refusé : ${again(why)}`],

  // Journal titles (server.ts)
  [/^Clone of (.+)$/, (id) => `Clone de ${id}`],
  [/^Update of (.+)$/, (id) => `Mise à jour de ${id}`],
  [/^Installation of (.+)$/, (tool) => `Installation de ${tool}`],
  [/^(.+) back on its default branch$/, (id) => `Retour de ${id} sur sa branche par défaut`],
  [/^code-atlas audit of (.+)$/, (id) => `Audit code-atlas de ${id}`],
  [/^zeus: API on (\S+), page on (\S+)$/, (api, page) => `zeus : API sur ${api}, page sur ${page}`],

  // What the server refuses (server.ts)
  [/^the request names no parent folder$/, () => 'il manque le dossier parent dans la requête'],
  [
    /^(.+) is not an account your gh knows$/,
    (login) => `${login} n’est pas un compte que ton gh connaît`,
  ],
  [
    /^an action only runs from the page itself$/,
    () => 'une action ne se lance que depuis la page elle-même',
  ],
  [
    /^the request body must be a JSON object$/,
    () => 'le corps de la requête doit être un objet JSON',
  ],
  [/^the request has no "id"$/, () => 'il manque « id » dans la requête'],
  [/^no followed repository is called (.*)$/, (id) => `aucun repo suivi ne s’appelle ${id}`],
  [
    /^code-atlas is not a tool of this folder$/,
    () => 'code-atlas n’est pas un outil de ce dossier',
  ],
  [/^no tool is called (.*)$/, (tool) => `aucun outil ne s’appelle ${tool}`],
  [
    /^opening a terminal in one click only works on macOS for now$/,
    () => 'ouvrir un terminal d’un clic ne marche que sur macOS pour l’instant',
  ],
  [
    /^(.+) is a plugin: it runs inside Claude Code$/,
    (tool) => `${tool} est un plugin : il tourne dans Claude Code`,
  ],
  [
    /^Claude Code is invited, never launched: "Drive with Claude" opens a session$/,
    () => 'Claude Code est invité, jamais lancé : « Piloter avec Claude » ouvre une session',
  ],
  [
    /^(.+) does not run in one click: its command is to copy$/,
    (tool) => `${tool} ne se lance pas d’un clic : sa commande est à copier`,
  ],
  [
    /^pick a cloned repository where (.+) is installed$/,
    (tool) => `choisis un repo cloné où ${tool} est installé`,
  ],
  [
    /^(.+) is installed neither in this repository nor on the machine$/,
    (tool) => `${tool} n’est installé ni dans ce repo ni sur la machine`,
  ],
  [
    /^(.+) is not installed on this machine$/,
    (tool) => `${tool} n’est pas installé sur cette machine`,
  ],
  [/^Terminal did not open: (.*)$/s, (why) => `Terminal ne s’est pas ouvert : ${again(why)}`],
  [/^Terminal did not open$/, () => 'Terminal ne s’est pas ouvert'],
  [
    /^macOS does not let Zeus drive Terminal: allow it in System Settings › Privacy & Security › Automation$/,
    () =>
      'macOS ne laisse pas Zeus piloter Terminal : autorise-le dans Réglages Système › Confidentialité et sécurité › Automatisation',
  ],
  [/^unknown reason$/, () => 'raison inconnue'],
  [/^this log entry no longer exists$/, () => 'cette entrée du journal n’existe plus'],
  [/^nothing runs under this number$/, () => 'rien ne tourne sous ce numéro'],
  [
    /^only a finished entry closes: stop it first$/,
    () => 'seule une entrée terminée se ferme : arrête-la d’abord',
  ],
  [/^(.+) is not followed in this folder$/, (login) => `${login} n’est pas suivi dans ce dossier`],
  [
    /^GitHub did not list the repositories of (.+?): (.*)$/s,
    (login, why) => `GitHub n’a pas listé les repos de ${login} : ${again(why)}`,
  ],
  [/^(.+) is not a repository of (.+)$/, (repo, login) => `${repo} n’est pas un repo de ${login}`],
  [
    /^check at least one repository — to follow nothing of (.+), uncheck the account$/,
    (login) => `coche au moins un repo — pour ne rien suivre de ${login}, décoche le compte`,
  ],
  [
    /^(.+) is not cloned: there is no folder to open a session on$/,
    (repo) => `${repo} n’est pas cloné : aucun dossier où ouvrir une session`,
  ],
  [
    /^the Claude app did not open: (.*)$/s,
    (why) => `l’application Claude ne s’est pas ouverte : ${again(why)}`,
  ],
  [
    /^no application took the link \(code (.+)\)$/,
    (code) => `aucune application n’a pris le lien (code ${code})`,
  ],
  [/^relative path: (.*)$/s, (asked) => `chemin relatif : ${asked}`],
  [/^unknown API route: (.*)$/, (route) => `route d’API inconnue : ${route}`],
  [/^this API only answers its own page$/, () => 'cette API ne répond qu’à sa propre page'],
  [/^internal server error$/, () => 'erreur interne du serveur'],

  // A parent folder and its config (home.ts, setup.ts)
  [/^give the path of a folder$/, () => 'indique le chemin d’un dossier'],
  [/^give the parent folder of your projects$/, () => 'indique le dossier parent de tes projets'],
  [/^nothing at (.+)$/, (dir) => `rien à l’emplacement ${dir}`],
  [/^(.+) is a file, not a folder$/, (dir) => `${dir} est un fichier, pas un dossier`],
  [
    /^(.+) is not a Zeus folder: no (\S+) here or above$/,
    (dir, marker) => `${dir} n’est pas un dossier Zeus : aucun ${marker} ici ni au-dessus`,
  ],
  [
    /^(.+) is not a Zeus folder: it has no (\S+)$/,
    (dir, marker) => `${dir} n’est pas un dossier Zeus : il n’a pas de ${marker}`,
  ],
  [/^(.+) is already a Zeus folder$/, (dir) => `${dir} est déjà un dossier Zeus`],
  [
    /^(.+) is already inside the Zeus folder (.+): its projects are followed there$/,
    (dir, above) => `${dir} est déjà dans le dossier Zeus ${above} : ses projets y sont suivis`,
  ],
  [
    /^(.+) does not exist: create that folder first$/,
    (dir) => `${dir} n’existe pas : crée d’abord ce dossier`,
  ],
  [/^invalid GitHub account name: (.*)$/, (name) => `nom de compte GitHub invalide : ${name}`],
  [/^(.+) is not a valid JSON object$/, (file) => `${file} n’est pas un objet JSON valide`],

  // GitHub and the tools around it (github.ts, machine.ts, status.ts, claudeMemory.ts)
  [
    /^the gh command is not found — install GitHub CLI, then "gh auth login"$/,
    () => 'la commande gh est introuvable — installe GitHub CLI puis « gh auth login »',
  ],
  [/^organizations unreadable: (.*)$/s, (why) => `organisations illisibles : ${again(why)}`],
  [/^unknown account: (.*)$/, (owner) => `compte inconnu : ${owner}`],
  [/^GitHub did not answer: (.*)$/s, (why) => `GitHub n’a pas répondu : ${again(why)}`],
  [/^GitHub, for (.+?): (.*)$/s, (owner, why) => `GitHub, pour ${owner} : ${again(why)}`],
  [
    /^GitHub: details unreadable for (\d+) repos \(CI, PRs, last commit\)$/,
    (n) => `GitHub : détails illisibles pour ${n} repos (CI, PR, dernier commit)`,
  ],
  [
    /^claude-context-viewer (\S+): reading the memory needs version (\S+) or later$/,
    (version, first) =>
      `claude-context-viewer ${version} : la lecture de la mémoire demande la version ${first} ou plus`,
  ],
  [
    /^claude-context-viewer: reading the memory took too long, given up$/,
    () => 'claude-context-viewer : lecture de la mémoire trop longue, abandonnée',
  ],
  [/^claude-context-viewer: memory unreadable$/, () => 'claude-context-viewer : mémoire illisible'],

  // The built-in tools' descriptions (home.ts)
  [
    /^Maps and audits a TypeScript project: feature graph, rules, score, AI audits\. Run on the parent folder, it offers your projects\.$/,
    () =>
      'Cartographie et audit d’un projet TypeScript : graphe des features, règles, score, audits IA. Lancé sur le dossier parent, il propose tes projets.',
  ],
  [
    /^What Claude Code really loads in a session, layer by layer, and the health of its memory\.$/,
    () =>
      'Ce que Claude Code charge réellement dans une session, couche par couche, et la santé de la mémoire.',
  ],
  [
    /^The agent that works in your repositories; Zeus answers it over MCP\. "Drive with Claude" opens a session on this folder\.$/,
    () =>
      'L’agent qui travaille dans tes repos ; Zeus lui répond par MCP. « Piloter avec Claude » ouvre une session sur ce dossier.',
  ],
]

/** A message inside a message — what an error says after its colon — gets the same treatment. */
const again = (text: string): string => toFrench(text)

export const toFrench = (text: string): string => {
  for (const [pattern, render] of RULES) {
    const match = pattern.exec(text)
    if (match) return render(...match.slice(1).map((part) => part ?? ''))
  }
  return text
}
