import type { Strings } from './en'
import type { enActions } from './en.actions'
import { mono } from './mono'

/** Les mots de ce qui se fait depuis la page : outils, dialogues, terminal, Claude. */
export const frActions: Pick<Strings, keyof typeof enActions> = {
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
}
