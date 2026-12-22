import type { Strings } from './en'
import type { enWelcome } from './en.welcome'
import { mono } from './mono'

/** Les mots de l’accueil et du choix d’un dossier parent. */
export const frWelcome: Pick<Strings, keyof typeof enWelcome> = {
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
    openHome: (name) => `Ouvrir ${name}`,
    enter: 'La touche Entrée l’ouvre aussi',
    choose: 'Choisir ton dossier de projets',
    orAccount: 'ou directement un compte',
    account: (home, account) => `Ouvrir ${home} sur le compte ${account}`,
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
}
