import type { Strings } from './en'
import type { enFleet } from './en.fleet'
import { mono } from './mono'

/** Les mots d’une flotte : ses repos, leur état, ce qui est à part. */
export const frFleet: Pick<Strings, keyof typeof enFleet> = {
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
      `git fetch sur les ${clones} en retard du tableau, puis avance rapide là où rien ne s’y oppose. Jamais de merge.`,
    updateAll: 'Tout mettre à jour',
  },

  sidebar: {
    fleet: 'Flotte',
    allRepos: 'Tous les repos',
    alsoHere: 'Aussi dans ce dossier',
    tools: 'Outils',
    toInstall: (count: number) => `${count} à installer`,
    running: (count: number) => `${count} en cours`,
    idle: 'rien en cours',
  },

  summary: {
    toHandle: (count: number) => `${count} ${count > 1 ? 'repos' : 'repo'} à traiter`,
    allCurrent: 'Tout est à jour',
    nothingCloned: 'Rien n’est encore cloné sur cette machine',
    noRepo: 'Aucun repo suivi',
    scope: (followed: number, cloned: number) =>
      `sur ${followed} ${followed > 1 ? 'suivis' : 'suivi'} · ${cloned} ${cloned > 1 ? 'clonés' : 'cloné'} sur cette machine`,
    filters: 'Filtrer les repos',
    all: 'Tout',
    allHint: 'Tous les repos suivis',
    toClone: 'À cloner',
    toCloneHint: 'Sur GitHub, pas sur cette machine',
    behind: 'En retard',
    behindHint: 'GitHub a des commits que le clone n’a pas',
    dirty: 'Modifs en cours',
    dirtyHint: 'Fichiers non commités',
    ahead: 'À pousser',
    aheadHint: 'Commits locaux non poussés',
    ci: 'CI en échec',
    ciHint: 'Sur la branche principale',
  },

  nextSteps: {
    title: 'À faire ici',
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
        title:
          'Le clone et GitHub ont chacun des commits que l’autre n’a pas : à régler à la main, Zeus ne fusionne jamais.',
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
    update: 'Mettre à jour',
    clone: 'Cloner',
    noMatch: 'Aucun repo ne correspond.',
    groups: {
      attention: { title: 'À traiter', hint: 'en retard, modifié, à pousser ou CI en échec' },
      current: { title: 'À jour', hint: 'rien à faire' },
      uncloned: { title: 'Pas encore clonés', hint: 'sur GitHub, pas sur cette machine' },
    },
    cloneAll: 'Tout cloner…',
    cloneAllPick: 'choisis un compte pour tout cloner',
    colRepo: 'Repo',
    colClone: 'Clone',
    colState: 'État',
    colGitHub: 'GitHub',
    atlasColTitle:
      'Le score que code-atlas a enregistré dans le repo : sa référence, pas une mesure du jour',
    colLastCommit: 'Dernier commit',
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
}
