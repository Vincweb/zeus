import type { Strings } from './en'
import type { enCommands } from './en.commands'

/** Les mots de la palette de commandes et des raccourcis clavier. */
export const frCommands: Pick<Strings, keyof typeof enCommands> = {
  palette: {
    open: 'Commandes',
    openTitle: 'Chercher un repo, lancer une action',
    placeholder: 'Chercher un repo, lancer une action…',
    repos: 'Repos',
    actionsOn: (repo: string) => `Actions sur ${repo}`,
    fleet: 'Flotte',
    openDetail: 'ouvrir',
    nothing: 'Rien ne correspond.',
    navigate: 'naviguer',
    choose: 'choisir',
    close: 'fermer',
    copyPath: 'Copier le chemin du clone',
    showAll: 'Voir tous les repos',
    showAccount: (label: string) => `Voir les repos de ${label}`,
    showTools: 'Voir les outils',
    showFolders: 'Voir les autres dossiers git',
    openTerminal: 'Ouvrir le terminal',
    closeTerminal: 'Réduire le terminal',
    refresh: 'Actualiser la flotte',
    updateAll: (count: number) => `Tout mettre à jour (${count})`,
    theme: (name: string) => `Thème : ${name}`,
    shortcuts: 'Raccourcis clavier',
  },
  shortcuts: {
    title: 'Raccourcis clavier',
    palette: 'Chercher un repo, lancer une action',
    search: 'Filtrer la liste',
    move: 'Repo suivant, repo précédent',
    open: 'Ouvrir le détail du repo',
    update: 'Mettre à jour le repo sélectionné',
    terminal: 'Ouvrir ou réduire le terminal',
    refresh: 'Actualiser la flotte',
    close: 'Fermer le détail',
    help: 'Afficher ces raccourcis',
    note: 'Hors d’un champ de saisie, et tant qu’aucune fenêtre n’est ouverte.',
  },
}
