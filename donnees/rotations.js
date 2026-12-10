/**
 * ============================================================================
 *  LA ROTATION
 * ============================================================================
 *
 *  Définition donnée par l'équipe INNOP'IA, à reprendre telle quelle.
 *
 *  Une ROTATION est une période de 3 semaines pour les apprentis :
 *  1 semaine à l'école et 2 semaines en entreprise.
 *  Dans le tableau de modularisation, onglet « 4. ORDONNANCEMENT HORAIRE »,
 *  chaque rotation s'appelle un « Stage » (Stage 1, Stage 2, etc.), et
 *  l'ordonnancement répartit les modules de la formation sur ces rotations.
 *
 *  Règles d'usage sur le site :
 *  - le site concerne TOUTES les formations du consortium (plusieurs dizaines),
 *    jamais une formation en particulier ;
 *  - n'afficher aucun nombre d'heures, aucune durée de module, aucun nombre
 *    de rotations : ils changent d'une formation à l'autre ;
 *  - pour illustrer, utiliser des modules génériques (« Module A »,
 *    « Module B »…) sans chiffres.
 * ============================================================================
 */

export const ROTATION = {
  nom: "Rotation",
  nomDansLeTableau: "Stage",
  onglet: "4. ORDONNANCEMENT HORAIRE",
  dureeEnSemaines: 3,
  semainesEcole: 1,
  semainesEntreprise: 2,
  definition:
    "Une rotation est une période de trois semaines : une semaine à l'école, deux semaines en entreprise. Dans le tableau de modularisation, onglet « 4. ORDONNANCEMENT HORAIRE », chaque rotation s'appelle un « Stage ». L'ordonnancement répartit les modules de la formation sur ces rotations."
};
