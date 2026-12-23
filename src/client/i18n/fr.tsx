import type { HomeInfo } from '../../shared/types'
import type { Strings } from './en'
import { frWelcome } from './fr.welcome'
import { frFleet } from './fr.fleet'
import { frActions } from './fr.actions'
import { frDetail } from './fr.detail'
import { frCommands } from './fr.commands'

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

  theme: {
    label: 'Thème',
    name: { system: 'Système', dark: 'Sombre', light: 'Clair' },
    title: {
      system: 'Comme le système',
      dark: 'Sombre, quoi que dise le système',
      light: 'Clair, quoi que dise le système',
    },
  },

  api: {
    failed: (status: number) => `la requête a échoué (${status})`,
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

  common: {
    requestFailed: 'la requête a échoué',
    close: 'Fermer',
    cancel: 'Annuler',
  },

  command: {
    copy: 'Copier la commande',
    copyThis: (command: string) => `Copier la commande : ${command}`,
  },

  ...frWelcome,
  ...frFleet,
  ...frActions,
  ...frDetail,
  ...frCommands,
}
