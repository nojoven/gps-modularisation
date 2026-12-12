/**
 * ============================================================================
 *  DONNÉES DE PRÉSENTATION D'INNOPIA (page d'accueil)
 * ============================================================================
 *  Source unique : sources/INNOPIA-presentation-reference.md
 *  (« INNOPIA : présentation de référence », décembre 2026). Ce document
 *  s'appuie sur le livre blanc INNOP'IA (juin 2026) et sur le référentiel des
 *  arbitrages et lignes rouges (décembre 2026), qui prime sur les autres
 *  documents.
 *
 *  Les textes sont repris tels quels ou presque. Le document lui-même n'est
 *  pas destiné aux équipes et ne doit jamais être publié : seul ce qui est
 *  rassemblé ici peut apparaître sur le site.
 *
 *  Volontairement ABSENTS de ce fichier (ne pas les ajouter sur le site) :
 *  les chiffres de production et de pilotage (capsules, nombre de formations
 *  visées, budget), le calendrier des formations, les points encore ouverts
 *  (§ 13 du document) et tout résultat d'impact (aucune mesure avant
 *  septembre 2027).
 *
 *  L'agent ne modifie pas ce fichier sans mon accord.
 * ============================================================================
 */

/**
 * Les trois noms et leur usage (§ 1, « Trois noms, trois usages »).
 * Sur le site, la démarche s'écrit INNOPIA, sans apostrophe.
 * Exception : les libellés officiels des rôles et des étapes, repris de
 * l'Excel et du logigramme, restent tels quels (par exemple
 * « Administrateur pédagogique INNOP'IA »).
 */
export const NOMS = {
  demarche: "INNOPIA",
  projet: "INNOP'IA 2",
  applicationApprenants: "espace INNOPIA",
  usage: {
    demarche: "Le nom public de la démarche commune des quatre centres, pour tous les publics.",
    projet: "Le projet financé par la Région Normandie (Région, instances de pilotage, livre blanc, marchés publics).",
    applicationApprenants: "L'application, telle que la voient les apprenants (jamais « appli INNOPIA »)."
  }
};

/** INNOPIA en bref (page d'accueil, textes validés par l'utilisateur). */
export const EN_BREF =
  "Dans notre contexte marqué par les évolutions démographiques et face à la transformation des métiers, " +
  "INNOPIA est une démarche qui permet de construire des parcours de formation adaptés aux acquis et aux besoins de chaque apprenant, " +
  "tout en tenant compte des attentes du marché du travail. " +
  "Commune à quatre centres de formation consulaires du réseau CCI Normandie, elle vise à construire, pour chaque apprenant, un parcours de formation certifiante sur mesure.";

/** INNOPIA en une phrase pour le pied de page commun (texte validé par l'utilisateur). */
export const EN_BREF_PIED =
  "INNOPIA est une démarche commune à quatre centres de formation consulaires du réseau CCI Normandie, " +
  "visant à construire, pour chaque apprenant, un parcours de formation certifiante sur mesure.";

/** Les quatre centres d'INNOP'IA 2 (§ 1 et § 3). */
export const CENTRES = [
  { nom: "IFA Campus Marcel Sauvage", ville: "Mont-Saint-Aignan", precision: "" },
  { nom: "ICEP", ville: "Caen", precision: "" },
  { nom: "ESCCI", ville: "Évreux", precision: "" },
  { nom: "FIM", ville: "Quatre sites : Cherbourg, Saint-Lô (deux sites), Granville", precision: "" }
];

/** Le principe en trois temps (panneau 01 issu de § 1 ; panneaux 02 et 03 validés par l'utilisateur). */
export const TROIS_TEMPS = [
  {
    titre: "Repérer finement les acquis",
    texte: "de la personne, grâce à un positionnement appuyé sur un outil qui utilise l'intelligence artificielle."
  },
  {
    titre: "Permettre aux équipes pédagogiques de se recentrer sur le cœur de leur métier",
    texte: "la transmission des savoirs et des compétences, en proposant un accompagnement ciblé, adapté aux besoins et à la progression de chaque apprenant."
  },
  {
    titre: "Enrichir et ajuster le parcours",
    texte: "Développer les compétences restant à acquérir, enrichir le parcours par des compétences complémentaires en phase avec les évolutions du métier et suivre les progrès de chaque apprenant en ajustant le parcours au besoin."
  }
];

/** La règle qui résume la place de la technologie (§ 1 et § 11). Mot pour mot. */
export const REGLE_IA = "L'IA prépare, l'équipe pédagogique décide.";

/** Raison d'être et ambition (§ 2). Citations, mot pour mot. */
export const RAISON_D_ETRE =
  "Reconnaître ce que chacun sait déjà pour le former à ce qui lui manque, au plus près des métiers de Normandie.";
export const AMBITION =
  "Passer d'un programme identique pour tous à un parcours construit sur ce que chacun sait.";

/** Le constat de départ (§ 2), résumé fidèle. */
export const CONSTAT =
  "Les apprenants arrivent avec des profils, des acquis, des contraintes et des projets de plus en plus différents, " +
  "alors que les formations sont encore conçues comme un parcours unique, suivi au même rythme par tout un groupe-classe. " +
  "La question n'est plus de savoir s'il faut personnaliser, mais comment le faire à grande échelle sans rendre l'organisation ingérable pour les équipes.";

/** Ce qu'INNOPIA n'est pas (§ 1). */
export const CE_QUE_CE_N_EST_PAS = [
  "Ce n'est pas un label : il n'existe aucune « formation INNOPIA ».",
  "Ce n'est pas une formation à distance : les contenus sont hybrides et le présentiel reste indispensable, notamment pour les gestes professionnels.",
  "Ce n'est pas un raccourci : INNOPIA ne réduit pas la durée des formations. Le contenu change, pas le diplôme.",
  "Ce n'est pas seulement un outil : INNOPIA porte une transformation des établissements, de leur organisation et de leurs pratiques."
];

/** Historique (§ 3). Dates seulement, aucun chiffre de pilotage. */
export const HISTORIQUE = [
  { periode: "2022", etape: "Constats partagés et ateliers entre les centres" },
  { periode: "2024 – juin 2026", etape: "INNOP'IA 1 : l'expérimentation (restauration), méthode commune de modularisation, application, Moodle régional" },
  { periode: "30 juin 2026", etape: "Livre blanc : bilan d'INNOP'IA 1" },
  { periode: "1er juillet 2026", etape: "INNOP'IA 2 : le passage à l'échelle, sur trois ans" },
  { periode: "Juin 2029", etape: "Fin prévue d'INNOP'IA 2" }
];

/** Ce qu'INNOP'IA 1 a appris (§ 3), reformulation fidèle. */
export const LECON_INNOPIA_1 =
  "L'application n'est pas « magique » : elle ne peut rien proposer sans une ingénierie précise, des données fiables, des règles claires et une validation humaine.";

/** Ce qui change pour les équipes pédagogiques (§ 4). */
export const GESTE_PROFESSIONNEL = {
  avant: "Je construis, je transmets, j'évalue.",
  apres: "J'analyse, je supervise, j'adapte, je contrôle, je valide."
};

/** La modularisation (§ 5). */
export const MODULARISATION = {
  principe:
    "Chaque formation est découpée, dans le respect du référentiel de certification (RNCP), en blocs puis en modules. " +
    "Chaque module a ses compétences, sa place dans le parcours, ses objectifs, ses modalités de positionnement et d'évaluation.",
  avant: "Une formation, un parcours identique pour tous.",
  apres: "Une formation, plusieurs combinaisons de modules possibles.",
  processus:
    "Un processus commun guide le passage d'une formation existante à une formation modularisée, de la décision d'ouverture jusqu'à sa mise en ligne."
};

/** L'accompagnement (§ 8 et § 5). Aucun nom de personne. */
export const ACCOMPAGNEMENT = {
  pilotes:
    "Quatre pilotes, un par centre, accompagnent le changement et passent progressivement le relais aux responsables de filière, aux responsables pédagogiques et aux formateurs.",
  supports: [
    "Des guides d'utilisation par rôle",
    "Des tutoriels vidéo",
    "Un guide du formateur",
    "Une capsule de présentation du processus de modularisation"
  ],
  message: "Personne ne porte seul le changement."
};

/** Mention affichée à la fin de l'étape 20 sur la suite hors modularisation. */
export const DEPLOIEMENT =
  "Une fois la formation intégrée, son déploiement commercial est conduit par d'autres équipes : il ne fait pas partie du processus de modularisation.";

/**
 * Lignes rouges (§ 12) qui concernent ce site. L'agent les vérifie avant
 * chaque compte rendu ; un test cherche les plus faciles à détecter.
 */
export const LIGNES_ROUGES = [
  "Écrire que l'IA décide, choisit ou « gère » le parcours.",
  "Écrire qu'un diagnostic est exact ou infaillible.",
  "Écrire qu'une durée sera raccourcie ou qu'une épreuve sera dispensée.",
  "Écrire « 100 % à distance » ou « entrée à tout moment ».",
  "Annoncer un taux de réussite, d'insertion ou de rupture.",
  "Écrire « les seuls » ou « les premiers ».",
  "Publier un témoignage reconstitué ou non autorisé par écrit.",
  "Présenter une fonction de l'application comme disponible alors qu'elle ne l'est pas.",
  "Donner des données de pilotage (avancement chiffré, budget) ou une réponse à une question non tranchée."
];
