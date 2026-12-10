import type { HomeInfo } from '../../shared/types'
import type { Strings } from './en'

const mono = (text: string) => <span className="font-mono">{text}</span>

/** La page en français : le même objet que `en.tsx`, clé pour clé — le type y veille. */
export const fr: Strings = {
  locale: 'fr',
  colon: ' :',
  justNow: 'à l’instant',

  meta: {
    title: 'Zeus — tes repos, d’un coup d’œil',
  },

  language: {
    label: 'Langue',
  },

  welcome: {
    footer: (
      <>
        Sert cette machine uniquement. Lit GitHub avec ton {mono('gh')}, tes clones avec{' '}
        {mono('git')}, et ne garde aucun jeton.
      </>
    ),
  },

  hero: {
    badge: 'Orchestrateur de repos · tourne sur ta machine',
    title: 'Toute ta flotte de repos,',
    titleAccent: 'd’un seul regard.',
    text: 'Zeus suit les repos de tes comptes GitHub et leurs clones sur cette machine. Il te dit lesquels sont en retard, où traîne du travail pas encore commité, ce que dit la CI — et te laisse cloner ou mettre à jour d’un clic, sans jamais forcer un merge.',
    open: 'Ouvrir ta flotte',
    how: 'Comment ça marche',
  },

  fleetArt: {
    label:
      'Zeus au centre, relié à huit repos : cinq à jour, un en retard, un à pousser, un pas encore cloné',
    ok: 'à jour',
    behind: 'en retard',
    ahead: 'à pousser',
    none: 'pas cloné',
  },

  pitch: {
    featuresTitle: 'Ce que Zeus fait pour toi',
    features: [
      {
        title: 'Rien à lister, rien à classer',
        text: 'Tu choisis un dossier parent. Tes comptes viennent de gh, tes repos de GitHub, tes clones d’un scan : un workspace, c’est un compte GitHub, et chaque clone est rattaché au sien par son remote.',
      },
      {
        title: 'L’état réel, sans rien toucher',
        text: 'Retard sur GitHub, modifications pas commitées, commits à pousser, CI, PR ouvertes, repos jamais clonés, dossiers git que personne ne suit.',
      },
      {
        title: 'Cloner et mettre à jour, tout droit',
        text: 'Un repo ou toute la flotte : un fetch, puis une avance rapide là où rien ne s’y oppose. Jamais de merge, de rebase ni de stash.',
      },
      {
        title: 'Les outils transverses',
        text: 'code-atlas, plugins Claude Code et les autres : où chacun est en place, et un clic pour l’installer — sur la machine, dans Claude Code, ou dans le clone d’un repo.',
      },
    ],
    stepsTitle: 'Comment ça marche',
    steps: [
      {
        title: 'Un dossier parent',
        text: 'Celui où vivent tes projets. Zeus y pose un dossier .zeus/ et rien d’autre : il le retrouve ensuite depuis n’importe quel sous-dossier, et rien n’est déplacé.',
      },
      {
        title: 'Zeus rapproche les deux côtés',
        text: 'GitHub, lu avec ton gh. Tes clones, lus avec git. Lire n’écrit rien, et rien ne quitte ta machine.',
      },
      {
        title: 'Tu regardes, puis tu agis',
        text: 'Depuis cette page, depuis le terminal, ou depuis Claude Code : une session ouverte sur le workspace interroge Zeus pour savoir où travailler.',
      },
    ],
    boundaryTitle: 'Zeus orchestre, il n’analyse pas',
    boundaryText:
      'Ce qui se voit en regardant un seul repo appartient à l’outil de ce repo. Ce qui demande plusieurs repos appartient à Zeus. Les deux se complètent : Zeus lance et rassemble, il ne refait pas l’analyse.',
    zeusScope: 'la flotte',
    zeusPoints: [
      'quels repos existent, et où sont leurs clones',
      'où en est chacun : retard, travail en cours, CI',
      'le même geste sur plusieurs repos à la fois',
    ],
    atlasScope: 'un projet',
    atlasPoints: [
      'l’architecture : features, couches, dépendances',
      'la qualité : règles, score, audits IA',
      'ce qui se lit dans le code d’un seul repo',
    ],
    nextTitle: 'La suite',
    nextIntro: 'Pas encore là — prévu, dans cet ordre ou un autre :',
    next: [
      'Ce qui n’est pas sur GitHub : stash, branches sans remote',
      'Services : déploiements et quotas',
    ],
    trust: [
      {
        title: 'Local',
        text: 'Cette page ne répond qu’à cette machine, et refuse toute autre origine.',
      },
      {
        title: 'Aucun jeton gardé',
        text: 'Zeus lit GitHub avec ton gh : il voit ce que ce login voit, rien de plus.',
      },
      {
        title: 'Toujours tout droit',
        text: 'Une mise à jour avance une branche ou la laisse où elle est. Elle ne fusionne jamais.',
      },
    ],
  },

  install: {
    title: 'Installer Zeus sur une autre machine',
    intro:
      'Rien n’est à transporter : tes repos sont sur GitHub, et Zeus ne retient rien d’autre. Sur un ordinateur neuf, trois commandes suffisent, puis il ne reste qu’à cloner.',
    steps: [
      {
        title: 'Les prérequis',
        text: 'Node 20 ou plus, git, et la ligne de commande de GitHub. Sur macOS, avec Homebrew :',
        note: 'Ailleurs : nodejs.org, git-scm.com et cli.github.com.',
      },
      {
        title: 'Te connecter à GitHub',
        text: 'Une fois par machine. Zeus lit GitHub avec cette connexion et ne garde aucun jeton.',
        note: null,
      },
      {
        title: 'Lancer Zeus dans le dossier de tes projets',
        text: 'Dans un dossier vide ou déjà plein : Zeus ouvre cette page et te guide.',
        note: 'Si cette machine envoie le scope @vincweb vers un autre registre (~/.npmrc), la commande répond 404 : ajoute --@vincweb:registry=https://registry.npmjs.org après npx.',
      },
    ],
    then: 'Ensuite, Zeus vérifie la machine, te demande le dossier parent de tes projets, et retrouve tes comptes et tes repos tout seul —',
    seeSetup: 'voir la configuration',
  },

  homes: {
    title: 'Tes dossiers de projets',
    subtitle: 'Un dossier parent, tes comptes GitHub dedans : un workspace par compte.',
    launchedHere: 'Lancé ici',
    opened: (when: string) => `Ouvert ${when}`,
    workspaces: 'workspace',
    workspacesMany: 'workspaces',
    open: 'Ouvrir',
    forgetTitle: 'Oublier ce dossier — rien n’est supprimé sur le disque',
    forgetLabel: (name: string) => `Oublier le dossier ${name}`,
    checkFailed: 'la vérification a échoué',
    openOther: 'Ouvrir un autre dossier',
    pathPlaceholder: '~/Projets',
    pathHelp: 'Un dossier que Zeus suit déjà, ou n’importe quel dossier à l’intérieur.',
    notFollowed: 'Zeus ne suit pas encore ce dossier',
    gitFound: 'dossier git trouvé',
    gitFoundMany: 'dossiers git trouvés',
    inside: 'dedans.',
    follow: 'Le suivre',
    searching: 'Recherche des dossiers…',
    none: 'Aucun dossier suivi pour l’instant. Choisis le dossier parent de tes projets, ou ouvre-en un par son chemin.',
    newFolder: 'Nouveau dossier',
    newFolderText:
      'Zeus vérifie la machine, te demande le dossier parent de tes projets, et retrouve tes comptes GitHub tout seul.',
    choose: 'Choisir un dossier',
  },

  footer: {
    newerTitle: 'Une version plus récente de Zeus est publiée sur npm',
    available: (version: string) => `${version} disponible`,
    whatsNew: 'nouveautés',
    devTitle: 'La page vient de Vite : Zeus est en cours de développement',
    promise: (
      <>sert cette machine uniquement · lit GitHub avec ton {mono('gh')} · ne garde aucun jeton</>
    ),
    report: 'Signaler un problème',
  },

  setup: {
    requestFailed: 'la requête a échoué',
    seeGh: 'voir https://cli.github.com pour ton système',
    seeGit: 'voir https://git-scm.com/downloads pour ton système',
    version: (version: string | null) => `version ${version ?? 'inconnue'}`,
    notFound: 'introuvable',
    ghNotFound: 'introuvable — Zeus lit GitHub à travers lui',
    account: 'Compte GitHub',
    signedInAs: (login: string) => `connecté en tant que ${login}`,
    notSignedIn: 'pas connecté',
    checkOnceGh: 'à vérifier une fois gh installé',
    loginHelp:
      'Lance cette commande dans un terminal, réponds à ses questions, puis reviens vérifier. Zeus ne te connecte pas lui-même : il ne voit jamais ton mot de passe ni ton jeton.',
    ghSays: 'Ce que dit gh :',
    clones: 'Clones',
    ssh: 'en SSH : ta clé est reconnue par GitHub',
    https: 'en HTTPS, avec la connexion de gh : aucune clé SSH reconnue par GitHub ici',
    home: 'Accueil',
    back: 'Retour à l’accueil',
    title: 'Choisir le dossier de tes projets',
    intro: (
      <>
        Zeus ne demande qu’une chose : le dossier parent où vivent — ou vivront — tes clones. Tes
        comptes viennent de {mono('gh')}, tes repos de GitHub : il n’y a rien à lister ni à classer.
        Rien n’est créé avant le dernier bouton.
      </>
    ),
    machineStep: 'Cette machine',
    checking: 'Vérification de git, de gh et de ta connexion…',
    recheck: 'Revérifier',
    folderStep: 'Le dossier parent',
    folderLabel:
      'Là où sont tes projets — les clones existants y sont retrouvés, les nouveaux y iront',
    folderPlaceholder: '~/Projets',
    folderDefault: 'Le dossier où Zeus a été lancé est proposé par défaut.',
    alreadyFollowed: 'Zeus suit déjà ce dossier.',
    openIt: 'L’ouvrir',
    insideFleet: 'Ce dossier est déjà dans une flotte que Zeus suit.',
    openThat: 'Ouvrir celle-ci',
    willCreate: (label: string) => <>{mono(label)} n’existe pas encore : il sera créé.</>,
    found: (count: string, label: string) => (
      <>
        {count} sous {mono(label)}. Rien n’est déplacé : Zeus y ajoute seulement un dossier{' '}
        {mono('.zeus/')}.
      </>
    ),
    gitFound: 'dossier git trouvé',
    gitFoundMany: 'dossiers git trouvés',
    empty: (label: string) => (
      <>
        Aucun dossier git sous {mono(label)} pour l’instant : tes repos seront à cloner. Zeus y
        ajoute seulement un dossier {mono('.zeus/')}.
      </>
    ),
    accountsStep: 'Tes comptes',
    accountsLater: 'Une fois git et ton compte GitHub en place.',
    readingAccounts: 'Lecture de tes comptes…',
    noAccount: 'aucun compte trouvé',
    accountsHelp:
      'Chaque compte GitHub est un workspace : un repo est dans celui du compte qui le possède, et un nouveau clone va dans un dossier à son nom. Décoche un compte pour le laisser de côté ; tu pourras y revenir.',
    yourAccount: 'Ton compte',
    organization: 'Organisation',
    follow: 'Suivre ce dossier',
    willDo: (label: string | undefined) =>
      `Crée ${label ?? 'ce dossier'}/.zeus/, puis ouvre ta flotte.`,
    stepOneLeft: 'Il reste une vérification à régler à l’étape 1.',
    takenHint: 'Ce dossier est déjà suivi : ouvre-le.',
    giveFolder: 'Indique le dossier parent de tes projets.',
  },

  api: {
    failed: (status: number) => `la requête a échoué (${status})`,
  },

  model: {
    diverged: 'la branche a divergé de GitHub : à régler à la main',
    ahead: 'à jour avec GitHub — des commits locaux restent à pousser',
    noUpstream: 'la branche ne suit aucune branche distante',
    upToDate: 'déjà à jour avec GitHub',
    rootGroup: 'À la racine',
    unclonedGroup: 'Pas encore clonés',
  },

  prompt: {
    orchestrator: (home: HomeInfo) =>
      `Tu es dans ${home.root} : le dossier parent de mes projets. Zeus y suit mes repos GitHub — un workspace par compte — et leurs clones.

Fais le point sur ma flotte :

1. Avec les outils MCP de Zeus : \`fleet\` avec \`filter: "attention"\`, puis \`home\` pour les autres dossiers git. S'ils ne sont pas disponibles, lance à la place cette commande, qui rend un tableau (ajoute \`--workspace <compte>\` pour un seul compte) : ${home.statusCommand}
2. Dis-moi en une phrase si quelque chose demande mon attention, puis, par ordre d'urgence : le travail qui peut se perdre (modifications non commitées, commits non poussés), la CI en échec, les clones en retard, les PR qui attendent.
3. Propose une ou deux suites concrètes, et attends ma réponse.

Ne modifie rien pour l'instant : pas de clone, pas de mise à jour, aucun changement dans un repo. Pour travailler dans un repo, ouvre une session dans le dossier de son clone (\`clone.path\`, donné par l'outil \`repo\`).`,
  },

  nav: {
    home: 'Accueil : choisir un dossier',
    changeFolder: 'Changer de dossier',
  },

  opening: {
    title: 'Zeus fait le tour de ta flotte…',
    reposOf: (accounts: string) => `les repos de ${accounts}`,
    yourAccounts: 'tes comptes, et les repos de chacun',
    machine: 'Cette machine',
    clonesUnder: (label: string) => `les clones sous ${label}`,
    slow: 'GitHub met plus de temps que d’habitude à répondre. Zeus attend sa réponse.',
    wait: 'Quelques secondes : le temps que GitHub réponde. Rien n’est modifié pendant la lecture.',
  },

  dashboard: {
    requestFailed: 'la requête a échoué',
    bulkUpdate: 'Mise à jour',
    bulkClone: 'Clonage',
    unreadable: 'Zeus n’a pas pu lire ce dossier',
    retry: 'Réessayer',
    chooseOther: 'Choisir un autre dossier',
    signedInAs: (login: string) => ` · connecté en tant que ${login}`,
    readAt: (time: string) => `Lu à ${time}`,
    terminalTitle:
      'Ce que le serveur de Zeus a lancé — clones, mises à jour, installations, outils — et ce qu’il a répondu',
    terminal: 'Terminal',
    failedSince: (count: number) => `${count} en échec depuis la dernière fois`,
    refresh: 'Actualiser',
    claudeTitle:
      'Ce qu’une session Claude Code ouverte ici sait de la flotte, et le prompt qui la lance',
    claude: 'Piloter avec Claude',
    all: 'Tous',
    accounts: 'Comptes suivis…',
    repos: 'Repos suivis…',
    search: 'Chercher un repo',
    searchPlaceholder: 'Chercher un repo, un langage, un dossier…',
    repo: 'repo',
    reposMany: 'repos',
    of: (shown: number, total: string) => `${shown} sur ${total}`,
    archived: 'archivé masqué',
    archivedMany: 'archivés masqués',
    notFollowed: 'non suivi',
    notFollowedMany: 'non suivis',
    reading: (repos: string) => `CI et PR de ${repos} en cours de lecture…`,
    clone: 'clone',
    clonesMany: 'clones',
    updateAllTitle: (clones: string) =>
      `git fetch sur les ${clones} en retard, puis avance rapide là où rien ne s’y oppose. Jamais de merge.`,
    nothingToUpdate: 'Rien à mettre à jour : aucun clone en vue n’est en retard sur GitHub',
    updateAll: 'Tout mettre à jour',
  },

  repoTable: {
    sync: {
      'not-cloned': {
        label: 'Pas cloné',
        title: 'Ce repo n’a pas de clone sous le dossier parent.',
      },
      'up-to-date': { label: 'À jour', title: 'Le clone a tout ce que GitHub a.' },
      behind: { label: 'En retard', title: 'GitHub a des commits que ce clone n’a pas.' },
      ahead: { label: 'À pousser', title: 'Ce clone a des commits qui ne sont pas sur GitHub.' },
      diverged: {
        label: 'Divergé',
        title: 'Le clone et GitHub ont chacun des commits que l’autre n’a pas.',
      },
      'no-upstream': {
        label: 'Sans amont',
        title: 'La branche courante ne suit aucune branche distante.',
      },
    },
    ci: { success: 'CI verte', failure: 'CI en échec', pending: 'CI en cours' },
    behindBy: (count: number) => `${count} en retard`,
    aheadBy: (count: number) => `${count} en avance`,
    dirtyTitle: 'Fichiers modifiés ou nouveaux, pas encore commités.',
    change: 'modif',
    changesMany: 'modifs',
    readingCi: 'Lecture de la CI et des PR en cours…',
    openPr: 'PR ouverte',
    openPrsMany: 'PR ouvertes',
    issue: 'issue',
    issuesMany: 'issues',
    auditTitle:
      'Jamais audité : lance code-atlas --update-baseline --skip-commands dans ce clone.\nIl enregistre le score dans .code-atlas/baseline.json, un fichier à commiter. Les règles statiques seulement : ni lint ni tests.',
    audit: 'Auditer',
    scoreOf: (when: string | null, families: string) =>
      `Score de la référence code-atlas${when ? ` enregistrée le ${when}` : ''}${families ? ` — ${families}` : ''}`,
    inPlace: 'en place',
    inPlaceTitle: 'code-atlas est en place ici, sans score enregistré',
    runToOpen: 'Lance code-atlas pour ouvrir ce projet d’un clic.',
    openInAtlas: 'Ouvrir ce projet dans code-atlas',
    memoryKinds: {
      'broken-link': 'liens cassés',
      orphan: 'hors de l’index',
      'dead-index': 'lignes d’index sans fichier',
      'index-cut': 'index trop long',
      'no-frontmatter': 'sans frontmatter',
      'no-name': 'sans name:',
      'name-not-slug': 'name: qui n’est pas un slug',
      'name-off-filename': 'name: différent du nom de fichier',
      'no-description': 'sans description:',
      'type-at-root': 'type: mal placé',
      'no-type': 'sans type',
      'unknown-type': 'type inconnu',
    },
    memoryTitle: (kinds: string, path: string) =>
      `La mémoire Claude Code de ce clone, d’après claude-context-viewer${kinds ? ` : ${kinds}` : ''}\nLe détail : claude-context-viewer memory ${path}`,
    memory: (problems: string) => `Mémoire : ${problems}`,
    problem: 'problème',
    problemsMany: 'problèmes',
    private: 'Repo privé',
    archived: 'Archivé',
    ownerTitle: 'Le compte GitHub qui possède ce repo',
    detached: 'HEAD détachée',
    file: 'fichier modifié ou nouveau',
    filesMany: 'fichiers modifiés ou nouveaux',
    switchBlocked: (files: string) => `Indisponible : ${files} — à commiter ou ranger d’abord`,
    switchTitle: (branch: string | null) =>
      `git fetch, git switch ${branch ?? ''}, puis avance rapide s’il est en retard. La branche quittée garde ses commits.`,
    backTo: (branch: string | null) => `Revenir sur ${branch ?? ''}`,
    updateTitle: 'git fetch, puis avance rapide si rien ne s’y oppose. Jamais de merge.',
    nothingToUpdate: (why: string) => `Rien à mettre à jour : ${why}`,
    update: 'Mettre à jour',
    clone: 'Cloner',
    noMatch: 'Aucun repo ne correspond.',
    colRepo: 'Repo',
    colClone: 'Clone',
    colState: 'État',
    colGitHub: 'GitHub',
    atlasColTitle:
      'Le score que code-atlas a enregistré dans le repo : sa référence, pas une mesure du jour',
    colLastCommit: 'Dernier commit',
  },

  tools: {
    scopes: {
      repo: 'Par projet',
      machine: 'Sur la machine',
      'claude-plugin': 'Plugin Claude Code',
    },
    onMachine: 'Installé sur la machine',
    notOnMachine: 'Pas installé sur la machine',
    onDemand: 'À la demande',
    installed: (version: string | null) => `Installé${version ? ` · ${version}` : ''}`,
    notInstalled: 'Pas installé',
    copied: 'Commande copiée',
    copy: (command: string) => `Copier la commande : ${command}`,
    requestFailed: 'la requête a échoué',
    inRepo: (name: string) => ` dans ${name}`,
    openedInTerminal: 'Ouvert dans Terminal',
    installedVersion: (version: string | null) => `Installé : ${version ?? '?'}`,
    available: (version: string) => `${version} disponible`,
    latest: (version: string) => `Dernière version : ${version}`,
    upToDate: 'à jour',
    running: 'En cours',
    showOutput: 'Voir la sortie',
    open: 'Ouvrir',
    stop: 'Arrêter',
    repoToRun: (name: string) => `Repo où lancer ${name}`,
    launchTitle: (command: string, place: string) =>
      `Lance ${command}${place} — ce qu’il écrit s’affiche dans le terminal de Zeus`,
    launch: 'Lancer',
    update: 'Mettre à jour…',
    install: 'Installer…',
    terminalTitle: (place: string, command: string) => `Ouvrir dans Terminal${place} : ${command}`,
    terminalLabel: (name: string) => `Ouvrir ${name} dans Terminal`,
    title: 'Outils transverses',
    missing: (count: number) => `${count} pas installé${count > 1 ? 's' : ''}`,
    updateOne: 'mise à jour',
    updatesMany: 'mises à jour',
    intro: (terminal: boolean) => (
      <>
        Ceux de Zeus, plus ceux que {mono('.zeus/config.json')} ajoute. « Lancer » le démarre dans
        Zeus, et son terminal (en haut de page) montre ce qu’il écrit
        {terminal ? ' ; l’icône de terminal l’ouvre plutôt dans Terminal' : ''}. Installer et mettre
        à jour montrent d’abord ce qui sera lancé.
      </>
    ),
  },

  common: {
    requestFailed: 'la requête a échoué',
    close: 'Fermer',
    cancel: 'Annuler',
  },

  installDialog: {
    update: 'Mettre à jour',
    install: 'Installer',
    byHand: 'Zeus ne l’installe pas d’un clic : voici sa commande, à lancer toi-même.',
    whichRepo: 'Dans quel repo',
    willRun: 'Ce que Zeus va lancer',
    perRepo:
      'Ajouté au repo choisi, comme dépendance de développement — pas pour toute la machine. Avec le gestionnaire de ce repo (bun, pnpm, yarn ou npm, selon son lockfile) ; il doit être propre, et l’ajout reste à commiter là-bas.',
    plugin: 'Redémarre Claude Code ensuite pour charger le plugin.',
    machine: 'Pour toute la machine.',
  },

  console: {
    states: { running: 'En cours', ok: 'Terminé', failed: 'En échec', stopped: 'Arrêté' },
    kinds: { zeus: 'Serveur', action: 'Action', tool: 'Outil' },
    empty:
      'Rien pour l’instant : les clones, les mises à jour, les installations et les outils lancés d’ici s’affichent ici, avec ce qu’ils écrivent.',
    close: 'Fermer',
    closeEntry: (title: string) => `Fermer ${title}`,
    output: 'Sortie',
    open: (url: string) => `Ouvrir ${url}`,
    stop: 'Arrêter',
    title: 'Terminal',
    subtitle: 'ce que le serveur de Zeus a lancé, et ce qu’il a répondu',
    closeFinished: (count: number) => `Fermer les terminés (${count})`,
    closeTerminal: 'Fermer le terminal',
  },

  summary: {
    all: 'Repos suivis',
    cloned: (count: number) => `${count} clonés sur cette machine`,
    toClone: 'À cloner',
    toCloneHint: 'sur GitHub, pas en local',
    behind: 'En retard',
    behindHint: 'GitHub a des commits en plus',
    dirty: 'Modifs en cours',
    dirtyHint: 'fichiers non commités',
    ahead: 'À pousser',
    aheadHint: 'commits locaux non poussés',
    ci: 'CI en échec',
    ciHint: 'sur la branche principale',
  },

  nextSteps: {
    title: 'À faire ici',
    notCloned: (count: number) =>
      `${count} ${count > 1 ? 'repos pas encore clonés' : 'repo pas encore cloné'}`,
    wouldGo: (folder: string, login: string) => (
      <>
        Chacun irait dans {mono(folder)}, le dossier du compte {login} : la même organisation que
        sur GitHub.
      </>
    ),
    severalAccounts:
      'Sur plusieurs comptes. Choisis un compte dans les onglets pour cloner ce qui lui manque, ou clone un repo à la fois depuis sa ligne.',
    cloneAll: 'Tout cloner…',
    claudeTitle: 'Claude ne voit pas encore cette flotte',
    claudeText: (label: string, above: string | null) => (
      <>
        Avec le serveur MCP de Zeus, une session Claude Code ouverte dans {mono(label)} ou dans un
        de ses clones connaît les repos, le chemin de chaque clone, lequel est en retard ou en cours
        de modification.{' '}
        {above !== null && (
          <>
            Le {mono('.mcp.json')} de {mono(above)} ne sert pas ici : tu peux le supprimer.{' '}
          </>
        )}
        Cette commande le déclare pour toutes tes sessions, à taper n’importe où : elle n’écrit rien
        dans {mono(label)}.
      </>
    ),
  },

  cloneDialog: {
    title: (name: string) => `Cloner ${name}`,
    intro: (home: string) => (
      <>
        Depuis GitHub, sous {mono(`${home}/`)}. Par défaut dans le dossier de son compte, comme sur
        GitHub.
      </>
    ),
    folder: (home: string) => `Dossier de destination, sous ${home}/`,
    rootPlaceholder: '(racine)',
    folderHelp: 'Vide pour la racine. Un dossier qui n’existe pas encore est créé.',
    clone: 'Cloner',
  },

  cloneAll: {
    title: (repos: string, login: string) => `Cloner ${repos} de ${login}`,
    intro: (https: boolean, folder: string) => (
      <>
        Depuis GitHub, en {https ? 'HTTPS avec la connexion de gh' : 'SSH'}, trois à la fois, dans{' '}
        {mono(folder)}. Un dossier qui existe déjà n’est jamais écrasé : le repo est alors signalé
        en échec et laissé tel quel.
      </>
    ),
    aLot: (count: number) =>
      `${count} repos, c’est un téléchargement conséquent. Tu peux aussi cloner seulement ceux dont tu as besoin, un par un.`,
    clone: (repos: string) => `Cloner ${repos}`,
  },

  reposDialog: {
    title: (login: string) => `Repos suivis de ${login}`,
    intro:
      'Tout coché, Zeus suit le compte entier, repos à venir compris. Sinon, seulement ceux que tu coches : les autres sortent du tableau, des actions et des réponses à Claude.',
    nothing: (login: string) => `GitHub n’a rien listé pour ${login}.`,
    search: 'Chercher un repo',
    searchPlaceholder: 'Chercher un repo…',
    checkAll: 'Tout cocher',
    uncheckAll: 'Tout décocher',
    allFollowed: (repos: string) => `Tous suivis : ${repos}`,
    someFollowed: (count: number, repos: string) =>
      `${count} suivi${count > 1 ? 's' : ''} sur ${repos}`,
    noMatch: 'Aucun repo ne correspond.',
    checkOne: (login: string) =>
      `Coche au moins un repo. Pour ne rien suivre de ${login}, décoche le compte dans « Comptes suivis ».`,
    save: 'Enregistrer',
  },

  accountsDialog: {
    title: 'Comptes suivis',
    intro: (
      <>
        Chaque compte GitHub que ton {mono('gh')} voit est un workspace. Décoche ceux que tu ne veux
        pas dans ce dossier.
      </>
    ),
  },

  zeusUpdate: {
    npmBefore: 'Installe la nouvelle version :',
    npmAfter: 'Puis arrête ce Zeus (Ctrl+C dans le terminal où il tourne) et relance-le.',
    npxBefore:
      'Arrête ce Zeus (Ctrl+C dans le terminal où il tourne), puis relance-le en demandant la dernière version :',
    unknownBefore: 'Mets Zeus à jour comme tu l’as installé, puis relance-le.',
    label: 'Nouvelle version de Zeus',
    released: (latest: string) => `Zeus ${latest} est sorti`,
    runsOn: (installed: string) => ` — cette page tourne sur ${installed}.`,
    notes: 'Voir les nouveautés',
    hide: 'Masquer jusqu’à la prochaine version',
  },

  claudeDialog: {
    title: 'Piloter avec Claude',
    wired: (scope: 'project' | 'user' | 'local' | null) => (
      <>
        Ce dossier est branché à Claude Code :{' '}
        {scope === 'project' ? (
          <>son {mono('.mcp.json')} déclare</>
        ) : (
          <>
            {mono('~/.claude.json')} déclare,{' '}
            {scope === 'user' ? 'pour tous tes dossiers' : 'pour ce dossier'},
          </>
        )}{' '}
        le serveur MCP de Zeus. Une session ouverte ici lui demande où travailler, puis ouvre une
        session dans le repo concerné.
      </>
    ),
    knowsTitle: 'Ce qu’il sait',
    knows:
      'les comptes et leurs repos, le chemin de chaque clone, lesquels sont en retard, modifiés ou prêts, la CI, les outils en place.',
    doesTitle: 'Ce qu’il fait quand tu le lui demandes',
    does: 'mettre à jour (avance rapide seulement), cloner, remettre un clone propre sur sa branche par défaut, lancer un premier audit code-atlas, installer un outil.',
    doesNotTitle: 'Ce qu’il ne fait pas',
    doesNot: 'analyser un projet : pour ça, il travaille dans le repo, avec ses propres outils.',
  },

  claudeActions: {
    opened: 'Ouvert dans Claude',
    open: 'Ouvrir dans Claude',
    copied: 'Copié',
    copy: 'Copier le prompt',
    hide: 'Masquer le prompt',
    show: 'Voir le prompt',
    help: 'Ouvre une nouvelle session dans l’app Claude, sur ce dossier. Le prompt est rempli, jamais envoyé : tu le relis et tu l’envoies toi-même.',
  },

  orphans: {
    reasons: {
      'no-remote': {
        label: 'Aucun remote',
        hint: 'Ce dossier git n’existe que sur cette machine.',
      },
      'not-github': { label: 'Remote hors GitHub', hint: 'Son origine n’est pas un repo GitHub.' },
      'other-account': {
        label: 'Autre compte GitHub',
        hint: 'Son origine est un repo d’un compte qui n’est pas suivi : celui de quelqu’un d’autre, ou un compte que tu as écarté.',
      },
      'unknown-repo': {
        label: 'Plus listé par GitHub',
        hint: 'Son origine est un repo d’un de tes comptes que GitHub ne liste plus : renommé, ou supprimé.',
      },
      'not-followed': {
        label: 'Repo non suivi',
        hint: 'Son origine est un repo d’un compte suivi, que tu as décoché dans « Repos suivis ».',
      },
      duplicate: {
        label: 'Copie en double',
        hint: 'Un autre dossier est déjà le clone de ce repo.',
      },
    },
    title: 'Autres dossiers git',
    busy: (count: number) => `${count} avec des modifs`,
    intro: 'Trouvés sous le dossier parent, sans repo suivi en face. Zeus n’y touche pas.',
  },

  archived: {
    title: 'Repos archivés',
    intro:
      'En lecture seule sur GitHub et pas clonés ici, donc hors du tableau. Un archivé qui a un clone y reste.',
    pushed: (when: string) => `dernier push ${when}`,
  },

  command: {
    copy: 'Copier la commande',
    copyThis: (command: string) => `Copier la commande : ${command}`,
  },

  // @@sections
}
