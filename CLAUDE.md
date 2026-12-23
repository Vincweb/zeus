# Zeus

Orchestrateur d'une flotte de repos git : état, clone / mise à jour, outils transverses.
Une CLI Node, une page locale, un serveur MCP. Voir `README.md` pour l'usage.

## Le modèle — à ne pas compliquer

Un **dossier parent** (celui qui contient `.zeus/`), et c'est tout ce qui se choisit. Le reste se
lit là où il vit : les **workspaces** sont les comptes GitHub que `gh` voit (toi, tes
organisations), les **repos** sont ceux que GitHub liste pour eux, les **clones** sortent d'un scan
et se rattachent à leur repo par leur remote. Un nouveau clone va dans `<racine>/<compte>/<repo>`.

- **Pas de seconde organisation.** Rien ne classe un repo dans un workspace à part GitHub. Pas de
  familles, pas de notes, pas de registre à la main : tout ce qui demanderait d'être tenu à jour
  finit périmé. Avant d'ajouter une clé à `.zeus/config.json`, se demander si l'information
  n'existe pas déjà quelque part où elle se lit.
- **Aucun chemin absolu enregistré.** La racine se trouve en remontant depuis le dossier courant
  (`findHome`). Ce qui dépend de la machine (SSH ou HTTPS, les clones présents) se constate à
  chaque lecture et ne s'écrit dans aucune config.
- **Ne rien coder en dur pour un compte.** L'outil sert une flotte perso comme celle d'une
  organisation de deux cents repos : pas d'hypothèse « tout est cloné », ni « tout tient en une
  requête ».

## Frontière — à ne pas franchir

Zeus **orchestre**, il n'analyse pas un projet. Ce qui se calcule en regardant un seul repo
(score, dépendances périmées, failles, audit IA) appartient à l'outil de ce repo — `code-atlas`
pour un projet TypeScript. Zeus le lance et rassemble ses résultats ; il ne lit ni lockfile ni
code. Avant d'ajouter une lecture « par repo » ici, se demander si elle n'a pas sa place là-bas.

Une seule exception, pour placer un outil dans un clone (`project.ts`) : y a-t-il un
`package.json`, nomme-t-il cet outil, et quel gestionnaire de paquets le nom du lockfile annonce —
sans jamais ouvrir le lockfile ni lire une version.

Zeus **ne coordonne pas d'agents** non plus. Claude Code le fait (sessions, fils d'un projet) ;
Zeus lui répond par `zeus mcp` : où sont les clones, dans quel état, lesquels sont prêts. Tout ce
que la page sait doit pouvoir se demander par un outil MCP.

## Commandes

```sh
pnpm dev --root ..     # API :4900 (tsx watch) + page :4901 (Vite), sur le dossier au-dessus
pnpm check             # lint + types + tests + build — avant de rendre la main
pnpm test              # node:test, fichiers *.test.ts à côté du code
pnpm format            # Prettier (CI lance `pnpm format:check`, sur le code comme sur la doc)
pnpm release patch     # une version : bump, commit, tag, push — voir `docs/releasing.md`
```

## Structure

```text
src/cli.ts              commandes : (page) · init · status · clone · update · mcp
src/shared/types.ts     le contrat entre serveur et page : ce que répond chaque route
src/shared/repoTypes.ts, toolTypes.ts   ce qu'est un repo, ce qu'est un outil (repris par types.ts)
src/shared/routes.ts    les URL de la page : `/`, `/fleet?root=…&workspace=…&show=…&repo=…`, `/setup`
src/shared/triage.ts    ce qu'il y a à faire d'un repo : en retard, modifié, à pousser, CI en échec
                        (lus pareil par la page et `zeus mcp`), et les trois piles de la page ;
                        details.ts : le détail arrivé après la liste
src/server/
  home.ts               le dossier parent : `.zeus/`, sa recherche, sa config facultative
  machine.ts            ce que la machine a : git, gh, compte, SSH ; les comptes (workspaces)
  github.ts             liste des repos d'un compte, puis leurs détails par petits lots
  local.ts              recherche des clones, lecture de `git status`
  reconcile.ts          le rapprochement GitHub ↔ clones : quel clone est à quel repo, et s'il est à jour
  status.ts             l'état d'une flotte, assemblé ; ce qui est détaillé tout de suite ou après
  actions.ts            clone, mise à jour (fetch + avance rapide), retour sur la branche par défaut
  setup.ts              faire d'un dossier un dossier parent
  tools.ts              où chaque outil est en place
  recipe.ts             les recettes d'installation : lecture, et les commandes qui en sortent (plan, lancement)
  install.ts            leur exécution : installer, mettre à jour, dire ce qui a échoué
  project.ts            les seules questions posées aux fichiers d'un projet (voir « Frontière »)
  terminal.ts           ouvrir Terminal sur un outil (macOS)
  atlas.ts              le score que code-atlas a enregistré dans un clone, et son premier audit
  claudeConfig.ts       ce que Claude Code écrit de lui-même : ses plugins, ses serveurs MCP
  claudeMemory.ts       ce que claude-context-viewer trouve de travers dans la mémoire Claude de chaque clone
  journal.ts            ce que le serveur de la page a fait : ses lignes, les actions, les outils lancés
  semver.ts             comparer deux versions
  versions.ts           les outils de la machine, Claude Code et Zeus lui-même sont-ils à jour
  selfCommand.ts        la commande qui relance ce Zeus, pour un prompt donné à un agent
  mcp/                  `zeus mcp` : index (protocole stdio), tools (catalogue), calls (appels), views (réponses)
  host.ts               qui a le droit de lire, qui a le droit d'agir
  http.ts               lire une requête, répondre en JSON, refuser
  routes/               les routes /api par sujet (homes, repos, tools, journal), leur table (index), ce
                        qu'elles partagent (context)
  server.ts             le serveur : qui est servi, l'API, la page
src/client/             la page (React, TanStack Query, Tailwind v4)
  public/               ce qui est servi tel quel : le favicon
  router.ts             l'écran courant, lu dans l'URL
  recent.ts             les dossiers déjà ouverts (localStorage — un confort, rien de plus)
  palette.ts            ce que la palette propose pour ce qui est tapé, ce qu'une touche demande
  theme.ts              le thème de la page : celui du système, sombre ou clair (localStorage) ;
                        un thème choisi est un attribut sur <html>, posé avant le premier
                        affichage par index.html
  components/Welcome    l'accueil : ce qu'est Zeus, choisir un dossier, installer Zeus ailleurs ;
                        son bouton ouvre le dossier connu (welcome/Hero, homeEntries, useHomes)
  components/Setup      choisir le dossier parent, sur une machine qui n'a jamais vu Zeus
  components/Opening    l'écran pendant la lecture d'une flotte
  components/Dashboard  une flotte : repos, actions, outils, autres dossiers git ; ses morceaux à
                        côté (Sidebar, TopBar, Summary, RepoCount) et son état dans des
                        hooks (useFleet, useConsole, useRepoActions, useRepoCursor, useFollowed)
  components/Summary    la phrase qui dit combien de clones sont à traiter, et les six filtres
  components/RepoTable  le tableau des repos, en trois piles (à traiter, à jour, pas encore clonés) ;
                        une ligne (RepoRow), ses cellules (RepoCells) ; étroit, il ne garde que le
                        nom, l'état, GitHub et le bouton
  components/RepoDetail un repo en entier, ouvert à côté de la liste : la première chose à traiter
                        et son bouton, puis son clone, GitHub, code-atlas, Claude (RepoFacts) —
                        lu dans le statut déjà là, sans rien redemander
  components/Commands   le clavier d'une flotte : la palette (⌘K, Palette), les touches de la page
                        (useShortcuts), la fenêtre qui les liste (Shortcuts) — une seconde voie
                        vers ce que la page fait déjà, jamais une action de plus
  components/Sidebar    le tour de la flotte : un compte par ligne, les outils, les autres dossiers
                        git, le terminal ; une colonne sur une fenêtre large, un bandeau sinon
  components/TerminalDock   le terminal de Zeus : le journal du serveur (Console), tenu en bas de la
                        page, sous la liste qui reste visible
  components/Footer     la fin de page : version, liens, le thème (ThemeSwitch), la langue
  i18n/                 la langue de la page : dictionnaires en/fr, découpés par écran (`en.fleet`…),
                        messages du serveur remis en français
  components/ZeusUpdate une version plus récente de Zeus : laquelle, la commande qui la prend
scripts/                ce qui sert à produire Zeus, jamais publié : les images du README sur la
                        flotte inventée (readme-images, demo-fleet), une version (release,
                        version), le README tel que npm le montre (package-readme.sh)
README.md               la page du produit, celle du paquet sur npm : ce que c'est, démarrer, où lire la suite
docs/                   la référence, une page par sujet (getting-started, the-page, cli, configuration,
                        tools, claude-code, updating, security, releasing) ; `docs/media` : les images
CONTRIBUTING.md         travailler sur Zeus lui-même
```

## Règles

- **Code en anglais. La page en français et en anglais** (`src/client/i18n` : `en.tsx` et
  `fr.tsx`, et leurs parties `en.*` / `fr.*`, tenus à jour ensemble, le type de l'un vérifie l'autre). La CLI,
  les erreurs et messages du serveur et les descriptions des outils MCP sont en anglais : la page
  remet en français ceux qu'elle affiche (`i18n/serverRules.ts`, et son test) — un message nouveau
  ou reformulé côté serveur y a sa ligne.
- **Le README et la doc sont en anglais**, comme ceux de code-atlas et de claude-context-viewer.
  Le README est la page du paquet sur npm : il reste court, et le détail d'un sujet va dans sa page
  de `docs/` — un comportement qui change se corrige là, pas dans les deux. Les images
  (`docs/media`) sortent de `pnpm readme:images`, qui lance le vrai Zeus sur une flotte inventée
  (`scripts/demo-fleet.ts`) — jamais de capture d'une vraie flotte.
- **Dans le README, une image reste `<img src="docs/media/…">` et un lien vers la doc
  `](docs/…)`** : la mise en ligne les réécrit vers les fichiers du tag
  (`scripts/package-readme.sh`), et refuse de publier s'il reste un chemin relatif d'une autre
  forme — la CI le rejoue sur une copie à chaque PR.
- **Une version part d'un tag `v<version>` et de rien d'autre** : `pnpm release` le pose,
  `release.yml` vérifie qu'il nomme la version de `package.json`, puis publie. Ne pas renommer ce
  workflow (npm lui fait confiance par son nom), ni pousser un tag depuis un autre workflow (un tag
  poussé avec `GITHUB_TOKEN` ne déclenche rien).
- **« À traiter » ne compte que des clones** (`src/shared/triage.ts`). Un repo qui n'est pas sur la
  machine reste dans sa pile quelle que soit sa CI : il n'y a rien à y faire ici, et son détail
  n'arrive qu'à la seconde passe — le compter ferait changer des lignes de pile pendant la lecture.
  La phrase-titre, elle aussi, ne compte que des clones. Un test le tient ; le filtre « CI en
  échec » de la page et le filtre `attention` de `zeus mcp`, eux, trouvent aussi ce qui n'est pas
  cloné.
- **Un bouton seulement là où il y a une action.** Pas de bouton grisé sur une ligne : l'état dit
  pourquoi il n'y a rien à faire. Les actions d'une pile (« Tout mettre à jour », « Tout cloner… »)
  sont sur sa ligne, et portent sur ce que le tableau montre.
- **Lire n'écrit rien.** `status` ne fait ni fetch ni écriture ; « en retard » se juge sur le
  commit de tête de la branche par défaut que GitHub annonce, comparé à ce que le clone contient.
- **GitHub coûte cher à interroger.** La liste d'un compte (noms, drapeaux) est rapide ; le détail
  (branche par défaut, CI, PR) ne l'est pas — sur deux cents repos, le demander d'un bloc expire.
  D'où les deux passes de `github.ts`, et `pendingDetails` : ne rien ajouter à la requête `LIST`
  sans la chronométrer sur une grosse organisation.
- **Une action ne reçoit qu'un `owner/name`.** URL et chemins viennent du statut que le serveur a
  lui-même collecté, jamais de la requête. Toute nouvelle action passe par `mayAct` (`host.ts`).
- **Mettre à jour n'avance que tout droit** : fetch puis `merge --ff-only`. Jamais de merge, de
  rebase, de stash, de reset. Revenir sur la branche par défaut (`switchToDefault`) suit la même
  règle, et seulement sur un clone sans aucune modification, fichiers non suivis compris.
- **Pas de shell, pas d'invite** : tout passe par `exec` (`execFile`, délai, invites coupées).
  Une seule exception, voulue : l'icône de terminal d'un outil ouvre Terminal (macOS) sur une
  ligne que l'utilisateur voit tourner et peut arrêter (`terminal.ts`). Le dossier et les mots y
  arrivent en arguments, cités par AppleScript (`quoted form of`), jamais collés dans le script.
- **Un outil lancé de la page tourne sous le serveur** (`journal.ts`) : `spawn` sans shell ni
  stdin, dans son propre groupe de processus, sa sortie gardée (bornée) pour la console. Il
  s'arrête d'un clic ou avec le serveur, jamais après. Claude Code ne se lance ni là ni dans
  Terminal : il est invité, jamais lancé — « Piloter avec Claude » ouvre une session dans l'app.
- **Le journal n'écrit que pour la page.** Seules les commandes d'une action y entrent (pas les
  lectures d'un statut), et rien de ce que partagent la CLI et `zeus mcp` n'imprime : leur sortie
  est la leur. Il vit en mémoire et part avec le serveur ; le processus MCP ne le voit pas.
- **Une config ne nomme jamais une commande.** Ce qu'un clic lance vient d'un petit nombre de
  formes fixes (`InstallRecipe`) ; la config n'y met qu'un nom de paquet ou de plugin, validé à la
  lecture. Une nouvelle sorte d'installation est une nouvelle forme dans `recipe.ts`, pas un champ
  libre. Dans un clone, on n'installe que s'il est propre, et on dit ce qui reste à commiter. Ce
  que « Lancer » tape se déduit aussi de la recette (`launchOf`) : le `run` d'une config est
  seulement montré, à copier.
- **Zeus rassemble les résultats d'un outil, il ne les calcule pas** : le score d'un clone est celui
  que code-atlas a enregistré (`.code-atlas/baseline.json`, sa référence), lu tel quel (`atlas.ts`)
  — un fichier absent ou d'une autre forme ne donne aucun score. « Auditer » lance code-atlas pour
  qu'il l'écrive lui-même (`--update-baseline --skip-commands`), seulement là où il n'y en a pas.
- **« À jour » ne vaut que pour la machine, Claude Code et Zeus lui-même** (`versions.ts`, à part
  du statut : npm et GitHub sont interrogés). La version d'un outil dans un projet relève des
  dépendances de ce projet — voir « Frontière ». Zeus ne se remplace jamais : il montre la commande
  qui prend sa dernière version (`upgradeAt`), et c'est à l'utilisateur de le relancer.
- **Aucun jeton stocké**, rien d'écrit sur GitHub : Zeus lit avec le `gh` de l'utilisateur,
  constate, et montre la commande (`gh auth login`) quand il manque quelque chose.
- **Claude est invité, jamais lancé** : un prompt ouvert dans l'app, rempli et non envoyé
  (`claudeLink`), ou copié. « Ouvrir dans Claude », sur un repo, ouvre une session vide sur le
  dossier de son clone — trouvé par le serveur, la page ne donne que `owner/name`.
- **La CLI ne force pas sa sortie** (`process.exitCode`, pas `process.exit`) : un état de 200 Ko lu
  à travers un tube serait tronqué.
- **Pas de dépendance à l'exécution** : la CLI publiée n'embarque que du Node.
- Les actions se testent sur des repos jetables (`actions.test.ts`), jamais sur de vrais clones.

## Ce qui reste à faire

- **Une idée pour plus tard devient une issue GitHub** (`gh issue create --repo Vincweb/zeus`) :
  une amélioration suggérée, un défaut repéré en passant, un point remis à plus tard. Pas de fichier
  de roadmap ni de TODO dans le code : ils vieillissent, une issue se ferme avec le PR qui la règle.
  Avant d'en ouvrir une, `gh issue list` pour ne pas la doubler.
- **Le repo est public** : une issue décrit le problème avec une flotte inventée. Elle ne nomme ni
  compte, ni organisation, ni repo de la vraie flotte de quelqu'un, et n'en donne pas les chiffres.
- Une issue est rédigée en français, comme les commits : le constat, ce qui est proposé, et ce dont
  elle dépend si ce n'est pas encore sur `main`.
