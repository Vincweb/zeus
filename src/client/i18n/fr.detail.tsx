import type { Strings } from './en'
import type { enDetail } from './en.detail'

/** Les mots du détail d’un repo, ouvert à côté de la liste. */
export const frDetail: Pick<Strings, keyof typeof enDetail> = {
  detail: {
    previous: 'Repo précédent',
    next: 'Repo suivant',
    close: 'Fermer le détail',
    private: 'Privé',
    lastCommit: (when: string) => `Dernier commit ${when}`,
    standing: {
      uncloned: {
        title: 'Pas cloné sur cette machine',
        text: (home: string) => `Sur GitHub, sans clone sous ${home}.`,
      },
      update: {
        title: (count: number) =>
          count > 0 ? `En retard de ${count} ${count > 1 ? 'commits' : 'commit'}` : 'En retard',
        text: (branch: string | null) =>
          `GitHub a des commits${branch ? ` sur ${branch}` : ''} que ce clone n’a pas encore.`,
        held: 'Des fichiers suivis sont modifiés : la mise à jour récupérera, et laissera la branche où elle est.',
      },
      dirty: 'Pas encore commités.',
      ahead: (count: number) => `${count} ${count > 1 ? 'commits' : 'commit'} à pousser`,
      ci: {
        title: (branch: string | null) => `CI en échec${branch ? ` sur ${branch}` : ''}`,
        text: 'Le dernier commit de la branche par défaut n’est pas passé.',
      },
    },
    clone: 'Clone',
    folder: 'Dossier',
    copyPath: 'Copier le chemin du clone',
    pathCopied: 'Chemin copié',
    branch: 'Branche',
    follows: (upstream: string) => `suit ${upstream}`,
    backBlocked: (branch: string | null, files: string) =>
      `Revenir sur ${branch ?? ''} attend un clone propre : ${files}.`,
    gap: 'Écart',
    toReceive: (count: number) => `${count} à recevoir`,
    toPush: (count: number) => `${count} à pousser`,
    level: 'au niveau de son amont',
    unfetched: 'du nouveau sur GitHub, pas encore récupéré',
    changes: 'Modifications',
    none: 'aucune',
    ci: 'CI',
    runs: 'Voir les runs',
    pullRequests: 'Pull requests',
    issues: 'Issues',
    open: (count: number) => `${count} ${count > 1 ? 'ouvertes' : 'ouverte'}`,
    defaultBranch: 'Branche par défaut',
    reading: 'lecture en cours…',
    recorded: (when: string) => `enregistré le ${when}`,
    claude: 'Claude',
    present: 'présent',
    absent: 'absent',
    memory: 'Mémoire',
    memoryFine: 'rien à signaler',
    memorySource: (path: string) =>
      `D’après claude-context-viewer. Le détail : claude-context-viewer memory ${path}`,
    openInClaude: 'Ouvrir dans Claude',
    openedInClaude: 'Ouvert dans Claude',
    openInClaudeTitle:
      'Ouvre une session de l’application Claude sur le dossier de ce clone. Rien n’y est écrit, rien n’est envoyé.',
    onGitHub: 'Voir sur GitHub',
  },
}
