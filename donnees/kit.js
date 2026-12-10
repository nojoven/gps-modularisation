/**
 * ============================================================================
 *  DONNÉES DU KIT DE LANCEMENT — « Kit_lancement_modularisation_INNOPIA2_v2.html »
 * ============================================================================
 *
 *  Complète donnees/processus.js (tiré de l'Excel) avec ce que seul le kit
 *  apporte : livrable, critère de sortie et passage de relais de chaque étape
 *  (§5), pièces du kit (§1), fiche de cadrage (§2), règles (§4), rituels
 *  (§6), modèles de mails (§8), risques (§9), indicateurs (§10).
 *
 *  Texte reproduit mot pour mot depuis le kit. Le corps des mails n'est pas
 *  recopié ici : il se lit dans sources/Kit_lancement_modularisation_INNOPIA2_v2.html
 *  et doit être repris tel quel, sans reformulation.
 *
 *  Le kit précise que les étapes 21 à 24 sortent de son périmètre : elles
 *  n'ont donc pas d'entrée dans QUI_FAIT_QUOI.
 * ============================================================================
 */

/** §1 — Les pièces du kit, l'étape qu'elles outillent et leur utilisateur principal. */
export const PIECES_DU_KIT = [
  { piece: "Fiche de cadrage et dossier MOD", section: 2, etapes: "1 et 2", utilisateur: "Commanditaire, pilote de programme" },
  { piece: "Réunion de lancement", section: 3, etapes: "3", utilisateur: "Pilote de programme" },
  { piece: "Règles de fonctionnement", section: 4, etapes: "3, puis en continu", utilisateur: "Équipe projet" },
  { piece: "Qui fait quoi", section: 5, etapes: "1 à 20", utilisateur: "Tous les rôles" },
  { piece: "Rituels de pilotage", section: 6, etapes: "4 à 20", utilisateur: "Pilote de programme" },
  { piece: "Planification dans Planner", section: 7, etapes: "2", utilisateur: "Pilote de programme" },
  { piece: "Modèles de mails", section: 8, etapes: "1, 2, 3, 9, 12, 14, 18, 20", utilisateur: "Selon l'étape" },
  { piece: "Risques, indicateurs, listes de contrôle", section: "9 à 11", etapes: "2 à 20", utilisateur: "Pilote de programme" }
];

/**
 * §5 — Qui fait quoi, étape par étape.
 * `porteur` et `passeLaMainA` : libellés du kit, tels quels (ils peuvent
 * différer de l'Excel, voir POINTS_OUVERTS dans processus.js).
 */
export const QUI_FAIT_QUOI = [
  { etape: 1,  porteur: "Commanditaire (directeur)", livrable: "Fiche de cadrage, feuilles 0 et 1", critereSortie: "Fiche complète, pilote et équipe nommés", passeLaMainA: "Pilote de programme" },
  { etape: 2,  porteur: "Pilote de programme", livrable: "Dossier MOD Teams, plan Planner (une tâche par étape)", critereSortie: "Liste du §2 cochée, accès testés", passeLaMainA: "Équipe projet" },
  { etape: 3,  porteur: "Pilote de programme", livrable: "Relevé de décisions", critereSortie: "Rôles acceptés, dates de validation posées", passeLaMainA: "Équipe projet" },
  { etape: 4,  porteur: "Ingénieur modularisation", livrable: "Feuilles 2 (synoptique), 3 (croisé compétences), 4 (ordonnancement)", critereSortie: "Toutes les compétences du référentiel couvertes ; sorties des prompts relues", passeLaMainA: "Expert métier" },
  { etape: 5,  porteur: "Expert métier", livrable: "Feuilles 2 à 4 validées", critereSortie: "Validation écrite, ajustements tracés", passeLaMainA: "Équipe pédagogique" },
  { etape: 6,  porteur: "Équipe pédagogique (1 formateur par discipline)", livrable: "Une feuille par module, synthèse prérequis, feuilles POSI et EVAL", critereSortie: "Chaque objectif a modalité, contenus et ressource (existante ou à produire) ; heures EG réparties ; questions POSI et EVAL par module", passeLaMainA: "Ingénieur modularisation" },
  { etape: 7,  porteur: "Ingénieur modularisation", livrable: "Tableau complet", critereSortie: "Feuilles 2 et 4 réajustées, cohérence d'ensemble vérifiée", passeLaMainA: "Pilote de programme" },
  { etape: 8,  porteur: "Pilote de programme", livrable: "Tableau validé (sauf feuille 6)", critereSortie: "Complétude, cohérence, pertinence attestées", passeLaMainA: "Ingénieur modularisation, équipe pédagogique" },
  { etape: 9,  porteur: "Pilote de programme", livrable: "Dossier RESSOURCES, mail", critereSortie: "Arborescence BC / modules / OP, présentiel et distanciel (capsules, non capsules) ; catalogue régional interrogé", passeLaMainA: "Équipe pédagogique" },
  { etape: 10, porteur: "Équipe pédagogique (1 référent par discipline)", livrable: "Ressources déposées", critereSortie: "Rangement conforme à l'arborescence", passeLaMainA: "Contrôleur qualité pédagogique" },
  { etape: 11, porteur: "Contrôleur qualité pédagogique", livrable: "Grille de conformité remplie", critereSortie: "Chaque ressource conforme, ou rejetée avec motif", passeLaMainA: "Pilote de programme" },
  { etape: 12, porteur: "Pilote de programme", livrable: "Mail de commande", critereSortie: "Liste des capsules et non capsules à produire", passeLaMainA: "Concepteur numérique" },
  { etape: 13, porteur: "Concepteur numérique", livrable: "Capsules et non capsules, grille de conformité complétée", critereSortie: "Recette croisée entre concepteurs", passeLaMainA: "Gestionnaire LMS" },
  { etape: 14, porteur: "Gestionnaire LMS", livrable: "Ressources en brouillon, mail de demande de recettage", critereSortie: "Zone de commentaires ouverte", passeLaMainA: "Équipe pédagogique" },
  { etape: 15, porteur: "Équipe pédagogique", livrable: "Commentaires LMS, feuille 04 de la grille qualité", critereSortie: "Chaque ressource recettée", passeLaMainA: "Concepteur numérique" },
  { etape: 16, porteur: "Concepteur numérique", livrable: "Ressources corrigées", critereSortie: "Chaque commentaire traité", passeLaMainA: "Gestionnaire LMS" },
  { etape: 17, porteur: "Contrôleur qualité pédagogique", livrable: "Ressources au catalogue régional, liens placés dans les parcours", critereSortie: "Chaque ressource publiée et reliée", passeLaMainA: "Pilote de programme" },
  { etape: 18, porteur: "Pilote de programme", livrable: "Mail à l'administrateur pédagogique INNOP'IA", critereSortie: "Phase ingénierie validée", passeLaMainA: "Administrateur pédagogique INNOP'IA" },
  { etape: 19, porteur: "Administrateur pédagogique INNOP'IA", livrable: "Feuille 6 importée, parcours de positionnement et, s'il est retenu, parcours d'évaluation saisis", critereSortie: "Import sans ligne en erreur", passeLaMainA: "Pilote de programme" },
  { etape: 20, porteur: "Pilote de programme", livrable: "Mail au consortium", critereSortie: "Rendu POSI et Formation conforme ; codification identique ; chaque ligne pointe une ressource publiée", passeLaMainA: "Commanditaire" }
];

/** §2 — Rubriques de la fiche de cadrage (étape 1, remplie par le commanditaire). */
export const FICHE_DE_CADRAGE = [
  { rubrique: "Intitulé de la formation", contenu: "Libellé exact" },
  { rubrique: "Parcours à concevoir", contenu: "Nombre et type (2 ans, 1 an, CPF…) avec publics cibles" },
  { rubrique: "Date d'ouverture envisagée", contenu: "Première entrée en formation" },
  { rubrique: "Portée", contenu: "Mono-site ou pluri-sites (lesquels)" },
  { rubrique: "Pilote de programme (également pilote OF)", contenu: "Nom" },
  { rubrique: "Équipe projet", contenu: "Un nom par rôle du process (§5)" },
  { rubrique: "Volumes horaires", contenu: "Répartition par discipline pour une formation « standard » (feuille 1)" },
  { rubrique: "Certification", contenu: "Code RNCP ou RS, certificateur, date de fin d'enregistrement" },
  { rubrique: "Disponibilités", contenu: "Temps libéré par membre de l'équipe, en jours par semaine" },
  { rubrique: "Date limite de mise en exploitation", contenu: "Date au-delà de laquelle la formation ne peut plus être prescrite pour la rentrée visée" }
];

/** §2 — Conditions de démarrage (la réunion de lancement n'a lieu que si elles sont remplies). */
export const CONDITIONS_DE_DEMARRAGE = [
  "Fiche de cadrage complète et transmise au pilote de programme",
  "Chaque rôle du process attribué à une personne nommée, qui a accepté",
  "Dates des validations des étapes 5, 8 et 11 posées dans les agendas des valideurs"
];

/** §4 — Les sept règles de fonctionnement (titres ; le détail se lit dans le kit). */
export const REGLES = [
  "Une seule source de vérité.",
  "Deux espaces, deux usages.",
  "Nommage des fichiers.",
  "Codification unique.",
  "Une validation est écrite dans la grille de qualité.",
  "L'IA propose, l'humain décide.",
  "Toute décision est consignée."
];

/**
 * §4, règle 5 — Les trois réponses possibles d'un valideur.
 * Le kit ajoute : « Le silence ne vaut pas validation ; passé le délai de
 * réponse convenu, le pilote relance puis alerte le COPROJ. »
 */
export const STATUTS_DE_VALIDATION = [
  { statut: "validé", precision: null },
  { statut: "validé avec réserves", precision: "réserves listées" },
  { statut: "refusé", precision: "motif et délai de reprise" }
];

/**
 * §6 — Rituels de pilotage.
 * Attention : la revue de validation y est prévue aux points de contrôle
 * 5, 8, 11, 15 et 20 ; l'étape 18 n'y figure pas (voir POINTS_OUVERTS).
 */
export const RITUELS = [
  { rituel: "Point d'avancement filière", frequence: "Hebdomadaire", duree: "30 min", participants: "Pilote, porteurs des étapes en cours", resultat: "Relevé d'actions dans Loop" },
  { rituel: "Revue de validation", frequence: "À chaque point de contrôle (5, 8, 11, 15, 20)", duree: "45 min", participants: "Valideur, porteur de l'étape précédente, pilote", resultat: "Décision écrite : validé, validé avec réserves, refusé (motif et délai de reprise)" },
  { rituel: "Remontée COPROJ", frequence: "Hebdomadaire", duree: "3 lignes par filière", participants: "Pilote vers chef de projet INNOP'IA 2", resultat: "État, prochain jalon, alerte éventuelle" },
  { rituel: "Point inter-filières", frequence: "Toutes les 2 semaines, tant que plusieurs filières avancent en parallèle", duree: "30 min", participants: "Pilotes des filières concernées, concepteurs numériques", resultat: "Pièges partagés, ressources mutualisées, charge des concepteurs arbitrée" },
  { rituel: "Retour d'expérience", frequence: "Une fois, après l'étape 20", duree: "1 h", participants: "Équipe projet au complet", resultat: "Amendements au process et au kit pour les filières suivantes" }
];

/** §8 — Les neuf modèles de mails : identifiant, étape(s), expéditeur et destinataire. */
export const MAILS = [
  { id: "M1", titre: "Décision d'ouverture", etapes: [1], de: "commanditaire", a: "pilote de programme" },
  { id: "M2", titre: "Invitation à la réunion de lancement et accès au dossier MOD", etapes: [2, 3], de: "pilote", a: "équipe projet" },
  { id: "M3", titre: "Rappel et préparation, J-2", etapes: [3], de: "pilote", a: "équipe projet" },
  { id: "M4", titre: "Relevé de décisions, J+1", etapes: [3], de: "pilote", a: "équipe projet, copie commanditaire" },
  { id: "M5", titre: "Commande de recensement des ressources existantes", etapes: [9], de: "pilote", a: "équipe pédagogique" },
  { id: "M6", titre: "Commande de production", etapes: [12], de: "pilote", a: "équipe de conception pédagogique régionale" },
  { id: "M7", titre: "Demande de recettage", etapes: [14], de: "gestionnaire LMS", a: "équipe pédagogique" },
  { id: "M8", titre: "Clôture de l'ingénierie", etapes: [18], de: "pilote", a: "administrateur pédagogique INNOP'IA" },
  { id: "M9", titre: "Mise en exploitation", etapes: [20], de: "pilote", a: "consortium, copie commanditaire" }
];

/** §9 — Registre des risques de lancement (estimations « à revoir en COPROJ » selon le kit). */
export const RISQUES = [
  { risque: "Formateurs (1 par discipline) indisponibles en période de cours pour les étapes 6, 10 et 15", probabilite: "Élevée", impact: "Élevé", signal: "Feuilles modules non commencées à J+5 de l'étape 6", parade: "Temps libéré inscrit dans la fiche de cadrage ; ateliers collectifs datés plutôt que travail diffus" },
  { risque: "Goulot chez les concepteurs numériques : plusieurs filières en parallèle, une seule licence Articulate", probabilite: "Élevée", impact: "Élevé", signal: "Commande de production non confirmée sous le délai demandé (M6)", parade: "Point inter-filières pour séquencer ; priorité donnée aux capsules des premiers modules du parcours" },
  { risque: "Production lancée avant la validation de l'étape 8", probabilite: "Moyenne", impact: "Moyen", signal: "Modules modifiés après l'étape 9", parade: "Ne commander que les modules déclarés stables ; décision tracée en COPROJ" },
  { risque: "Validation métier tardive ou superficielle", probabilite: "Moyenne", impact: "Élevé", signal: "Aucune date de validation dans l'agenda de l'expert à J+2 du lancement", parade: "Date posée en réunion de lancement ; réponse écrite obligatoire" },
  { risque: "Sorties des prompts acceptées sans relecture", probabilite: "Moyenne", impact: "Élevé", signal: "Croisé compétences rendu sans aucune correction", parade: "Règle 6 du §4 ; l'expert métier vérifie la couverture du référentiel" },
  { risque: "Codification divergente entre tableau, import et LMS", probabilite: "Moyenne", impact: "Élevé", signal: "Lignes en erreur à l'import (étape 19)", parade: "Charte d'indexation appliquée dès l'étape 4 et rappelée au lancement" },
  { risque: "Versions concurrentes du process en circulation", probabilite: "Élevée", impact: "Faible", signal: "Références d'étapes discordantes dans les échanges", parade: "Seule la version en vigueur du process est déposée dans le dossier MOD" },
  { risque: "Certification proche de sa date de fin d'enregistrement RNCP", probabilite: "Faible", impact: "Élevé", signal: "Date de fin antérieure à la sortie de la première cohorte", parade: "Rubrique certification de la fiche de cadrage" }
];

/** §10 — Les six indicateurs de suivi. */
export const INDICATEURS = [
  { indicateur: "Écart aux jalons", calcul: "Jours ouvrés entre date prévue et date réelle, par jalon" },
  { indicateur: "Validation au premier passage", calcul: "Part des validations (étapes 5, 8, 11, 15) obtenues sans refus" },
  { indicateur: "Allers-retours de recettage", calcul: "Nombre moyen de cycles commentaires–ajustement par ressource" },
  { indicateur: "Taux de réutilisation", calcul: "Ressources existantes validées (étape 11) rapportées au total des ressources du parcours" },
  { indicateur: "Délai de traitement par étape", calcul: "Durée réelle comparée au délai cible" },
  { indicateur: "Conformité de l'import", calcul: "Part des lignes importées qui pointent une ressource publiée (étape 20)" }
];
