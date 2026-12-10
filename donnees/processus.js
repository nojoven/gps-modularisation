/**
 * ============================================================================
 *  DONNÉES MÉTIER DU PROCESSUS DE MODULARISATION INNOP'IA
 * ============================================================================
 *
 *  Source unique de vérité du site. Aucune page ne doit écrire en dur un
 *  numéro d'étape, un intitulé, un rôle ou un livrable : tout vient d'ici.
 *
 *  Origine des données
 *  -------------------
 *  - Étapes, rôles, profils, actions, moyens, destinataires :
 *    fichier « PROCESS MODULARISATION_INNOPIA_VD.xlsx », feuille PROCESS,
 *    extraits automatiquement, texte reproduit tel quel (fautes de frappe
 *    comprises : « certiication », « Asssitant »). Ne pas corriger sans
 *    accord du pilotage du projet.
 *  - Points de contrôle : lignes ombrées de la feuille PROCESS (étapes
 *    5, 8, 11, 15, 18, 20), qui correspondent aux six losanges du
 *    logigramme « Logigramme Process Modularisation_INNOPIA_VD.pdf ».
 *  - Couleurs des rôles : relevées au pixel dans la légende du logigramme.
 *  - Cadre général : feuille CADRE GENERAL.
 *
 *  Règle d'or : si une information manque ou se contredit, elle va dans
 *  POINTS_OUVERTS, jamais dans une invention.
 * ============================================================================
 */

/**
 * Les rôles officiels du processus, dans l'ordre de la légende du logigramme.
 * `couleur` : fond de la case dans le logigramme (repère visuel déjà connu
 * des utilisateurs, à réutiliser tel quel sur le site).
 */
export const ROLES = [
  { id: "commanditaire", libelle: "Commanditaire",                      couleur: "#CED4DB" },
  { id: "pilote",        libelle: "Pilote de programme",                couleur: "#CFE4FF" },
  { id: "ingenieur",     libelle: "Ingénieur modularisation",           couleur: "#B8F5ED" },
  { id: "expert",        libelle: "Expert métier",                      couleur: "#E8E2C8" },
  { id: "equipe",        libelle: "Équipe pédagogique",                 couleur: "#DEDEFF" },
  { id: "controleur",    libelle: "Contrôleur qualité pédagogique",     couleur: "#FCFCCA" },
  { id: "concepteur",    libelle: "Concepteur numérique",               couleur: "#FFDDA6" },
  { id: "lms",           libelle: "Gestionnaire LMS",                   couleur: "#FFD6F5" },
  { id: "admin",         libelle: "Administrateur pédagogique INNOP'IA", couleur: "#FFD9D9" }
];

/**
 * Destinataire collectif qui n'est pas un rôle : l'Excel écrit
 * « EQUIPE PROJET (au complet) » aux étapes 2 et 3.
 */
export const DESTINATAIRES_COLLECTIFS = [
  { id: "equipe-projet", libelle: "Équipe projet (au complet)" }
];

/**
 * Les phases. `etapes` liste les numéros, tels que les donnent l'Excel
 * et le logigramme (attention : Identifier va de 9 à 12, Produire de 13 à 17).
 * `resume` est volontairement vide : texte de vulgarisation à rédiger,
 * puis à faire valider avant publication.
 */
export const PHASES = [
  { id: "cadrer",      numero: 1, nom: "Cadrer",      cleExcel: "CADRER",      etapes: [1, 2, 3],              perimetrePrincipal: true,  resume: null },
  { id: "concevoir",   numero: 2, nom: "Concevoir",   cleExcel: "CONCEVOIR",   etapes: [4, 5, 6, 7, 8],        perimetrePrincipal: true,  resume: null },
  { id: "identifier",  numero: 3, nom: "Identifier",  cleExcel: "IDENTIFIER",  etapes: [9, 10, 11, 12],        perimetrePrincipal: true,  resume: null },
  { id: "produire",    numero: 4, nom: "Produire",    cleExcel: "PRODUIRE",    etapes: [13, 14, 15, 16, 17],   perimetrePrincipal: true,  resume: null },
  { id: "integrer",    numero: 5, nom: "Intégrer",    cleExcel: "INTEGRER",    etapes: [18, 19, 20],           perimetrePrincipal: true,  resume: null },
  // Hors périmètre principal : l'Excel les place sous le bandeau
  // « APRÈS LA MISE EN EXPLOITATION ».
  { id: "mettre-a-jour", numero: 6, nom: "Mettre à jour", cleExcel: "METTRE À JOUR", etapes: [21, 22, 23, 24], perimetrePrincipal: false, resume: null }
];

/**
 * Les 24 étapes, reproduites depuis la feuille PROCESS.
 * - porteurs / destinataires : identifiants de ROLES (ou de
 *   DESTINATAIRES_COLLECTIFS) ; les champs *Texte gardent la cellule brute.
 * - actions, moyens, profils : une entrée par ligne de la cellule Excel.
 * - estPointDeControle : vrai si la ligne est ombrée dans l'Excel.
 */
export const ETAPES = [
  // --- Étape 1 (ligne 2 de la feuille PROCESS) ---
  {
    "numero": 1,
    "phase": "CADRER",
    "intitule": "Décision d'ouverture de formation modularisée",
    "porteurs": [
      "commanditaire"
    ],
    "porteurTexte": "COMMANDITAIRE",
    "profils": [
      "Directeur"
    ],
    "actions": [
      "Détermine",
      "L'intitulé de la formation",
      "Le nb et le type de parcours à concevoir (2 ans, 1 an, CPF...) avec publics cibles",
      "La date d'ouverture envisagée",
      "Si le projet est mono-site ou pluri-sites",
      "Le nom du chef de projet",
      "La constitution de l'équipe projet à mobiliser",
      "La répartition des volumes horaires par discipline pour une formation \"standard\" [par expert métier]"
    ],
    "moyens": [
      "Tableau modularisation : Feuilles 0 (Cadrage parcours) et 1 (Répartition volumes horaires par discipline)"
    ],
    "destinataires": [
      "pilote"
    ],
    "destinataireTexte": "PILOTE DE PROGRAMME",
    "estPointDeControle": false
  },
  // --- Étape 2 (ligne 3 de la feuille PROCESS) ---
  {
    "numero": 2,
    "phase": "CADRER",
    "intitule": "Préparation des travaux d'ingénierie de modularisation",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "Crée un dossier MOD dans Teams dans lequel il met à disposition :",
      "Le référentiel complet du diplôme visé (activités, compétences, évaluation)",
      "Le tableau de modularisation avec feuilles 0 et 1 renseignées et toutes les autres feuilles préparamétrées mais vierges",
      "Le prompt Modularisation",
      "Le prompt Ordonnancement",
      "Le rétroplanning de livraison (avec proposition de répartition des tâches au sein de l'équipe projet)",
      "Ouvre l'accès à Teams à toute l'équipe projet comme espace de travail et utilise LOOP pour les groupes de travail"
    ],
    "moyens": [
      "Dossier Teams"
    ],
    "destinataires": [
      "equipe-projet"
    ],
    "destinataireTexte": "EQUIPE PROJET \n(au complet)",
    "estPointDeControle": false
  },
  // --- Étape 3 (ligne 4 de la feuille PROCESS) ---
  {
    "numero": 3,
    "phase": "CADRER",
    "intitule": "Lancement des travaux de modularisation",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "Organise une visio ou une réunion de lancement avec l'équipe projet"
    ],
    "moyens": [
      "Visio ou réunion"
    ],
    "destinataires": [
      "equipe-projet"
    ],
    "destinataireTexte": "EQUIPE PROJET \n(au complet)",
    "estPointDeControle": false
  },
  // --- Étape 4 (ligne 5 de la feuille PROCESS) ---
  {
    "numero": 4,
    "phase": "CONCEVOIR",
    "intitule": "Ingénierie de modularisation",
    "porteurs": [
      "ingenieur"
    ],
    "porteurTexte": "INGENIEUR MODULARISATION",
    "profils": [
      "Ingénieur formation",
      "Ingénieur pédagogique",
      "Assistant formation"
    ],
    "actions": [
      "A partir de l'ensemble des éléments mis à disposition dans le dossier Teams, continue de renseigner le tableau de modularisation, c'est-à-dire les feuilles :",
      "2. Synoptique",
      "3. Croisé compétences",
      "4. Ordonnancement du parcours"
    ],
    "moyens": [
      "Tableau de modularisation",
      "Prompt Modularisation (passage du référentiel au découpage BC/modules)",
      "Prompt Ordonnancement (passage du synoptique à un ordonnancement des modules)"
    ],
    "destinataires": [
      "expert"
    ],
    "destinataireTexte": "EXPERT METIER",
    "estPointDeControle": false
  },
  // --- Étape 5 (ligne 6 de la feuille PROCESS) ---
  {
    "numero": 5,
    "phase": "CONCEVOIR",
    "intitule": "Validation métier\n(1ère validation - Ingénierie de modularisation)",
    "porteurs": [
      "expert"
    ],
    "porteurTexte": "EXPERT METIER",
    "profils": [
      "Resp filière",
      "Expert métier",
      "Resp pédagogique"
    ],
    "actions": [
      "Ajuste et valide les travaux d'ingénierie de modularisation en s'assurant de la pertinence technique"
    ],
    "moyens": [
      "Tableau de modularisation",
      "(feuilles 2, 3, 4)"
    ],
    "destinataires": [
      "equipe"
    ],
    "destinataireTexte": "EQUIPE PEDAGOGIQUE",
    "estPointDeControle": true
  },
  // --- Étape 6 (ligne 7 de la feuille PROCESS) ---
  {
    "numero": 6,
    "phase": "CONCEVOIR",
    "intitule": "Ingénierie pédagogique",
    "porteurs": [
      "equipe"
    ],
    "porteurTexte": "EQUIPE PEDAGOGIQUE",
    "profils": [
      "1 formateur par discipline"
    ],
    "actions": [
      "Structure les modules à partir des objectifs pédagogiques (définis dans le synoptique : feuille 2) et de l'ordonnancement (feuille 4), en prenant appui sur la liste des savoirs associés à chaque discipline (référentiel certiication)",
      "Précise pour chaque objectif :",
      "LA MODALITE : présentielle / distancielle \"Capsule\" / distancielle \"Non capsule\"",
      "LES CONTENUS ASSOCIES",
      "LES RESSOURCES : existantes ou à produire",
      "Détermine le nb d'heures EG intégré aux modules / EG non intégré",
      "Crée, pour chaque module, des questions de positionnement (à l'entrée du module) et des questions d'évaluation (en sortie de module)"
    ],
    "moyens": [
      "Tableau de modularisation",
      "1 feuille par module",
      "1 feuille Synthèse Prérequis",
      "1 feuille POSI par module",
      "1 feuille EVAL par module",
      "(Positionnement / Module / Evaluation)"
    ],
    "destinataires": [
      "ingenieur"
    ],
    "destinataireTexte": "INGENIEUR MODULARISATION",
    "estPointDeControle": false
  },
  // --- Étape 7 (ligne 8 de la feuille PROCESS) ---
  {
    "numero": 7,
    "phase": "CONCEVOIR",
    "intitule": "Finalisation Ingénierie de modularisation",
    "porteurs": [
      "ingenieur"
    ],
    "porteurTexte": "INGENIEUR MODULARISATION",
    "profils": [
      "Ingénieur formation",
      "Ingénieur pédagogique",
      "Assistant formation"
    ],
    "actions": [
      "Réajuste le tableau de modularisation en fonction des travaux d'ingénierie pédagogique (feuilles 2 : Synoptique et 4 : Ordonnancement)",
      "S'assure de la parfaite complétude et cohérence de l'ensemble du fichier de modularisation"
    ],
    "moyens": [
      "Tableau de modularisation"
    ],
    "destinataires": [
      "pilote"
    ],
    "destinataireTexte": "PILOTE DE PROGRAMME",
    "estPointDeControle": false
  },
  // --- Étape 8 (ligne 9 de la feuille PROCESS) ---
  {
    "numero": 8,
    "phase": "CONCEVOIR",
    "intitule": "Validation Qualité et conformité règlementaire\n(2ème validation - Ingénierie de modularisation)",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "Vérifie la complétude, la cohérence et la pertinence de l'ensemble des feuilles du tableau de modularisation"
    ],
    "moyens": [
      "Tableau de modularisation",
      "(toutes les feuilles sauf 6)"
    ],
    "destinataires": [
      "ingenieur",
      "equipe"
    ],
    "destinataireTexte": "INGENIEUR MODULARISATION\nEQUIPE PEDAGOGIQUE",
    "estPointDeControle": true
  },
  // --- Étape 9 (ligne 10 de la feuille PROCESS) ---
  {
    "numero": 9,
    "phase": "IDENTIFIER",
    "intitule": "Commande de recensement des ressources pédagogiques existantes",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "Crée un dossier RESSOURCES dans Teams, organisé par BC / Modules / OP, dans lequel il met à disposition :",
      "Un dossier PRESENTIEL (pour mise à disposition, si besoin)",
      "Un dossier DISTANCIEL, composé de 2 sous-dossiers CAPSULES et NON CAPSULES, puis sous-dossiers par discipline",
      "Interroge le catalogue régional pour sonder les ressources existantes",
      "Lance la commande de recensement des ressources pédagogiques existantes et adaptées du côté des formateurs"
    ],
    "moyens": [
      "Teams",
      "Mail à l'équipe pédagogique"
    ],
    "destinataires": [
      "equipe"
    ],
    "destinataireTexte": "EQUIPE PEDAGOGIQUE",
    "estPointDeControle": false
  },
  // --- Étape 10 (ligne 11 de la feuille PROCESS) ---
  {
    "numero": 10,
    "phase": "IDENTIFIER",
    "intitule": "Transmission des ressources pédagogiques",
    "porteurs": [
      "equipe"
    ],
    "porteurTexte": "EQUIPE PEDAGOGIQUE",
    "profils": [
      "1 référent par discipline"
    ],
    "actions": [
      "Dépose dans le dossier RESSOURCES les contenus existants, par BC / Modules / OP / Modalités présentielle ou distancielle / Discipline"
    ],
    "moyens": [
      "Teams"
    ],
    "destinataires": [
      "controleur"
    ],
    "destinataireTexte": "CONTROLEUR QUALITE PEDAGOGIQUE",
    "estPointDeControle": false
  },
  // --- Étape 11 (ligne 12 de la feuille PROCESS) ---
  {
    "numero": 11,
    "phase": "IDENTIFIER",
    "intitule": "Validation des ressources pédagogiques existantes\n(3ème validation - Pédagogique)",
    "porteurs": [
      "controleur"
    ],
    "porteurTexte": "CONTROLEUR QUALITE PEDAGOGIQUE",
    "profils": [
      "Resp pédagogique",
      "Ingénieur pédagogique"
    ],
    "actions": [
      "Vérifie la conformité pédagogique des ressources transmises"
    ],
    "moyens": [
      "Grille de conformité de ressource pédagogique"
    ],
    "destinataires": [
      "pilote"
    ],
    "destinataireTexte": "PILOTE DE PROGRAMME",
    "estPointDeControle": true
  },
  // --- Étape 12 (ligne 13 de la feuille PROCESS) ---
  {
    "numero": 12,
    "phase": "IDENTIFIER",
    "intitule": "Commande de production des ressources pédagogiques digitales",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "Lance la commande de conception des ressources pédagogiques CAPSULES et NON CAPSULES auprès des concepteurs pédagogiques numériques"
    ],
    "moyens": [
      "Mail à l'équipe de conception pédagogique régionale"
    ],
    "destinataires": [
      "concepteur"
    ],
    "destinataireTexte": "CONCEPTEUR NUMERIQUE",
    "estPointDeControle": false
  },
  // --- Étape 13 (ligne 14 de la feuille PROCESS) ---
  {
    "numero": 13,
    "phase": "PRODUIRE",
    "intitule": "Conception des ressources pédagogiques digitales \n(PHASE 1 Conception)",
    "porteurs": [
      "concepteur"
    ],
    "porteurTexte": "CONCEPTEUR NUMERIQUE",
    "profils": [
      "Concepteur pédagogique"
    ],
    "actions": [
      "Produit les CAPSULES identifiées dans le tableau de modularisation",
      "Produit les activités pédagogiques autonomes NON CAPSULES identifiées dans le tableau de modularisation"
    ],
    "moyens": [
      "Tableau de modularisation (Feuilles Modules)",
      "Prompt Digitalisation"
    ],
    "destinataires": [
      "lms"
    ],
    "destinataireTexte": "GESTIONNAIRE LMS",
    "estPointDeControle": false
  },
  // --- Étape 14 (ligne 15 de la feuille PROCESS) ---
  {
    "numero": 14,
    "phase": "PRODUIRE",
    "intitule": "Publication des ressources pédagogiques digitales, en mode bac à sable\n(1ère publication)",
    "porteurs": [
      "lms"
    ],
    "porteurTexte": "GESTIONNAIRE LMS",
    "profils": [
      "Concepteur pédagogique"
    ],
    "actions": [
      "Met à disposition de l'équipe pédagogique les CAPSULES et NON CAPSULES produites (en mode brouillon, avec possibilité de laisser des commentaires)",
      "Envoie un mail à l'équipe pédagogique pour demander le recettage"
    ],
    "moyens": [
      "LMS"
    ],
    "destinataires": [
      "equipe"
    ],
    "destinataireTexte": "EQUIPE PEDAGOGIQUE",
    "estPointDeControle": false
  },
  // --- Étape 15 (ligne 16 de la feuille PROCESS) ---
  {
    "numero": 15,
    "phase": "PRODUIRE",
    "intitule": "Relecture et Recettage des ressources pédagogiques digitales",
    "porteurs": [
      "equipe"
    ],
    "porteurTexte": "EQUIPE PEDAGOGIQUE",
    "profils": [
      "1 référent par discipline"
    ],
    "actions": [
      "Vérifie la pertinence pédagogique des CAPSULES et NON CAPSULES",
      "Contrôle la conformité des ressources produites et remplit la feuille 04 de la Grille qualité conformité",
      "Laisse des commentaires dans la zone prévue à cet effet par l'administrateur LMS"
    ],
    "moyens": [
      "LMS (zone de commentaires)"
    ],
    "destinataires": [
      "concepteur"
    ],
    "destinataireTexte": "CONCEPTEUR NUMERIQUE",
    "estPointDeControle": true
  },
  // --- Étape 16 (ligne 17 de la feuille PROCESS) ---
  {
    "numero": 16,
    "phase": "PRODUIRE",
    "intitule": "Ajustement des ressources pédagogiques digitales \n(PHASE 2 Conception)",
    "porteurs": [
      "concepteur"
    ],
    "porteurTexte": "CONCEPTEUR NUMERIQUE",
    "profils": [
      "Concepteur pédagogique"
    ],
    "actions": [
      "Réajuste les CAPSULES et NON CAPSULES au regard des commentaires laissés par l'équipe pédagogique en phase recettage"
    ],
    "moyens": [
      "LMS (zone de commentaires)"
    ],
    "destinataires": [
      "lms"
    ],
    "destinataireTexte": "GESTIONNAIRE LMS",
    "estPointDeControle": false
  },
  // --- Étape 17 (ligne 18 de la feuille PROCESS) ---
  {
    "numero": 17,
    "phase": "PRODUIRE",
    "intitule": "Publication définitive des ressources pédagogiques digitales\n(2ème publication)",
    "porteurs": [
      "controleur",
      "lms"
    ],
    "porteurTexte": "CONTROLEUR QUALITE PEDAGOGIQUE\n& GESTIONNAIRE LMS ?",
    "profils": [
      "Concepteur pédagogique"
    ],
    "actions": [
      "Le contrôleur qualité publie la ressource au catalogue régional et place les liens vers les contenus dans les parcours de formation"
    ],
    "moyens": [
      "LMS"
    ],
    "destinataires": [
      "pilote"
    ],
    "destinataireTexte": "PILOTE DE PROGRAMME",
    "estPointDeControle": false
  },
  // --- Étape 18 (ligne 19 de la feuille PROCESS) ---
  {
    "numero": 18,
    "phase": "INTEGRER",
    "intitule": "Clôture ingénierie de modularisation",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "Valide la finalisation de la phase Ingénierie",
      "Adresse un mail à l'administrateur MOD pour que la formation puisse être importée dans Appli INNOPIA"
    ],
    "moyens": [
      "Mail"
    ],
    "destinataires": [
      "admin"
    ],
    "destinataireTexte": "ADMINISTRATEUR PEDAGOGIQUE INNOPIA",
    "estPointDeControle": true
  },
  // --- Étape 19 (ligne 20 de la feuille PROCESS) ---
  {
    "numero": 19,
    "phase": "INTEGRER",
    "intitule": "Administration du parcours dans l'appli INNOPIA",
    "porteurs": [
      "admin"
    ],
    "porteurTexte": "ADMINISTRATEUR PEDAGOGIQUE INNOPIA",
    "profils": [
      "Asssitant technico-pédagogique"
    ],
    "actions": [
      "Complète la feuille 6 (tableau d'import Formation) qui sera injectée dans l'appli INNOP'IA",
      "Importe dans INNOPIA le tableau d'import Formation",
      "Saisit dans INNOPIA le parcours de Positionnement (en prenant appui sur la feuille 5. Synthèse prérequis et les feuilles POSI par module )",
      "Et le parcours EVAL dans INNOPIA ?"
    ],
    "moyens": [
      "Tableau de modularisation (feuille 6 : tableau d'import Formation + feuilles POSI des modules + feuille 5 : Synthèse prérequis)",
      "Appli INNOPIA"
    ],
    "destinataires": [
      "pilote"
    ],
    "destinataireTexte": "PILOTE DE PROGRAMME",
    "estPointDeControle": false
  },
  // --- Étape 20 (ligne 21 de la feuille PROCESS) ---
  {
    "numero": 20,
    "phase": "INTEGRER",
    "intitule": "Validation de l'import dans l'appli INNOPIA",
    "porteurs": [
      "pilote"
    ],
    "porteurTexte": "PILOTE DE PROGRAMME",
    "profils": [
      "1 parmi la liste de tous les rôles"
    ],
    "actions": [
      "S'assure du bon rendu sur l'appli INNOPIA (Parcours POSI et FORMATION)",
      "Vérifie la codification unique et partagée entre le tableau de modularisation , d'import et le LMS",
      "Vérifie que chaque ligne importée pointe une ressource publiée",
      "Adresse un mail à l'ensemble du consortium pour informer de la mise en exploitation de la formation modularisée"
    ],
    "moyens": [
      "Appli INNOPIA",
      "Mail au commanditaire"
    ],
    "destinataires": [
      "commanditaire"
    ],
    "destinataireTexte": "COMMANDITAIRE",
    "estPointDeControle": true
  },
  // --- Étape 21 (ligne 25 de la feuille PROCESS) ---
  {
    "numero": 21,
    "phase": "METTRE À JOUR",
    "intitule": "Signalement d'une anomalie ou obsolescence",
    "porteurs": [
      "equipe"
    ],
    "porteurTexte": "EQUIPE PEDAGOGIQUE",
    "profils": [
      "1 formateur par discipline"
    ],
    "actions": [
      "Signale une anomalie ou une obsolescence"
    ],
    "moyens": [
      "Mail au concepteur"
    ],
    "destinataires": [
      "concepteur"
    ],
    "destinataireTexte": "CONCEPTEUR NUMERIQUE",
    "estPointDeControle": false
  },
  // --- Étape 22 (ligne 26 de la feuille PROCESS) ---
  {
    "numero": 22,
    "phase": "METTRE À JOUR",
    "intitule": "Création d'une nouvelle version",
    "porteurs": [
      "concepteur"
    ],
    "porteurTexte": "CONCEPTEUR NUMERIQUE",
    "profils": [
      "Concepteur pédagogique"
    ],
    "actions": [
      "Le concepteur conçoit la nouvelle version"
    ],
    "moyens": [
      "Outil de conception"
    ],
    "destinataires": [
      "controleur"
    ],
    "destinataireTexte": "CONTROLEUR QUALITE PEDAGOGIQUE",
    "estPointDeControle": false
  },
  // --- Étape 23 (ligne 27 de la feuille PROCESS) ---
  {
    "numero": 23,
    "phase": "METTRE À JOUR",
    "intitule": "Validation et publication de la nouvelle version",
    "porteurs": [
      "admin",
      "controleur"
    ],
    "porteurTexte": "CONTROLEUR QUALITE PEDAGOGIQUE\n& ADMINISTRATEUR PEDAGOGIQUE INNOPIA",
    "profils": [
      "Resp pédagogique",
      "Ingénieur pédagogique",
      "Asssitant technico-pédagogique"
    ],
    "actions": [
      "Valide la nouvelle version (contrôleur pédagogique)",
      "Déprécie, archive et retire l'ancienne version du LMS (contrôleur pédagogique) et de l'application (administrateur pédagogique INNOPIA)"
    ],
    "moyens": [
      "LMS",
      "Application"
    ],
    "destinataires": [
      "admin"
    ],
    "destinataireTexte": "ADMINISTRATEUR PEDAGOGIQUE INNOPIA",
    "estPointDeControle": false
  },
  // --- Étape 24 (ligne 28 de la feuille PROCESS) ---
  {
    "numero": 24,
    "phase": "METTRE À JOUR",
    "intitule": "Revue de conformité",
    "porteurs": [
      "admin"
    ],
    "porteurTexte": "ADMINISTRATEUR PEDAGOGIQUE INNOPIA",
    "profils": [
      "Asssitant technico-pédagogique"
    ],
    "actions": [
      "Vérifie la conformité catalogue / application tous les trimestres"
    ],
    "moyens": [
      "LMS",
      "Application"
    ],
    "destinataires": [],
    "destinataireTexte": "",
    "estPointDeControle": false
  }
];

/**
 * Points que les documents ne tranchent pas, ou sur lesquels ils divergent.
 *
 * USAGE INTERNE UNIQUEMENT : ces points ne sont JAMAIS affichés sur le site
 * (pas de rubrique, pas de badge). Ils servent à l'équipe et à l'agent :
 * tant qu'un point n'est pas tranché, le site n'affiche, pour l'étape
 * concernée, que ce que l'Excel officiel dit, sans le point d'interrogation
 * et sans prendre parti. Sources : Excel (feuille PROCESS), logigramme PDF,
 * kit de lancement HTML, « Argumentaire MOD OPTIMISE.pdf ».
 */
export const POINTS_OUVERTS = [
  {
    etape: 17,
    sujet: "Qui publie définitivement les ressources ?",
    constat: "Trois sources, trois réponses : l'Excel écrit « CONTROLEUR QUALITE PEDAGOGIQUE & GESTIONNAIRE LMS ? » (avec un point d'interrogation) ; le logigramme colore l'étape comme celle du Gestionnaire LMS ; le kit (§5) désigne le Contrôleur qualité pédagogique."
  },
  {
    etape: 19,
    sujet: "Le parcours d'évaluation est-il saisi dans l'appli INNOP'IA ?",
    constat: "L'Excel se termine par « Et le parcours EVAL dans INNOPIA ? » ; le kit écrit « s'il est retenu ». La décision n'est pas prise."
  },
  {
    etape: 18,
    sujet: "La clôture de l'ingénierie a-t-elle une revue de validation ?",
    constat: "L'étape 18 est un point de contrôle (ligne ombrée de l'Excel, losange du logigramme), mais le kit (§6) ne prévoit la revue de validation qu'aux étapes 5, 8, 11, 15 et 20."
  },
  {
    etape: 13,
    sujet: "Faut-il valider les capsules avant leur intégration au LMS ?",
    constat: "Un commentaire de l'Excel (cellule H14, ligne de l'étape 13) pose la question ; la réponse renvoie au recettage dans le LMS. Question posée puis écartée, à mentionner sans la rouvrir."
  },
  {
    etape: null,
    sujet: "Combien de jours dure le processus ?",
    constat: "L'Excel et le kit ne donnent aucune durée. « Argumentaire MOD OPTIMISE.pdf » cite une autre version du processus (23 étapes, J0 à J90, durées par étape), qui ne correspond pas à l'Excel en vigueur (24 étapes). Le site n'affiche aucune durée officielle tant que le pilotage n'a pas fourni la version de référence."
  }
];

/**
 * Points que le kit a tranchés depuis l'Excel : conservés pour mémoire.
 */
export const POINTS_RESOLUS = [
  {
    etape: null,
    sujet: "La « rotation »",
    resolution: "Définie par l'équipe : période de 3 semaines (1 semaine à l'école, 2 en entreprise), nommée « Stage » dans l'onglet « 4. ORDONNANCEMENT HORAIRE » du tableau de modularisation. Voir donnees/rotations.js."
  },
  {
    etape: 20,
    sujet: "À qui s'adresse le mail de mise en exploitation ?",
    resolution: "L'Excel hésitait entre « l'ensemble du consortium » et « Mail au commanditaire ». Le kit (modèle M9) tranche : pilote → consortium, copie commanditaire."
  }
];

/** Cadre général (feuille CADRE GENERAL), texte brut. */
export const CADRE_GENERAL = {
  "Enjeux": ". Offrir un processus de prescription de parcours commun sur tout le territoire normand et facilitant pour les clients (entreprises, apprenants)\n. Optimiser le temps et les ressources dédiés à la prescription de parcours",
  "Objectifs": ". Déterminer les étapes clés et moyens à mobiliser dans le cadre d'un projet d'ouverture de formation modularisée (de la décision d'ouverture à la prescription des parcours personnalisés)\n. Formaliser un process régional de modularisation et déploiement des formations en mode \"modularisé\"",
  "Périmètre": "Toute nouvelle formation dont la modularisation est souhaitée par l'un des 4 membres du projet INNOP'IA 2",
  "Délai d'application": "Démarrage : 01/07/2026\nFin : process pérenne donc pas de fin"
};
