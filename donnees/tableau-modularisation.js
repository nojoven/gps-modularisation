/** Feuilles et interventions du tableau de modularisation dans le dossier MOD. */
const cadrage = { 1: 'remplit', 2: 'dépose', 8: 'valide' };
const conception = { 2: 'dépose vierge', 4: 'remplit', 5: 'ajuste et valide', 8: 'valide' };
const reajustement = { ...conception, 7: 'réajuste' };
const pedagogie = { 2: 'dépose vierge', 6: 'remplit', 8: 'valide' };

export const FEUILLES_MOD = [
  { id: "f0", nom: "0. Cadrage parcours", cases: cadrage },
  { id: "f1", nom: "1. Répartition volumes horaires par discipline", cases: cadrage },
  { id: "f2", nom: "2. Synoptique", cases: reajustement },
  { id: "f3", nom: "3. Croisé compétences", cases: conception },
  { id: "f4", nom: "4. Ordonnancement du parcours", cases: reajustement },
  { id: "modules", nom: "1 feuille par module", cases: pedagogie },
  { id: "f5", nom: "5. Synthèse Prérequis", cases: pedagogie },
  { id: "posi", nom: "1 feuille POSI par module", cases: pedagogie },
  { id: "eval", nom: "1 feuille EVAL par module", cases: pedagogie },
  { id: "f6", nom: "6. Tableau d'import Formation", cases: { 2: 'dépose vierge', 19: 'complète' } }
];

export const ETAPES_MOD = [
  { numero: 1, role: 'commanditaire', horsPhase: true },
  { numero: 2, role: 'pilote', horsPhase: true },
  { numero: 4, role: 'ingenieur' },
  { numero: 5, role: 'expert', controle: true },
  { numero: 6, role: 'equipe' },
  { numero: 7, role: 'ingenieur' },
  { numero: 8, role: 'pilote', controle: true },
  { numero: 19, role: 'admin', horsPhase: true }
];

export const TEXTES_MOD = {
  "ferme": "Un seul fichier dans le dossier MOD : feuilles 0 et 1 renseignées, toutes les autres préparamétrées mais vierges.",
  "metier": "Étape 5 : validation métier des feuilles 2, 3 et 4.",
  "validation": "Étape 8 : toutes les feuilles sauf la 6.",
  "titre": "Le tableau de modularisation, feuille par feuille",
  "chapeau": "Un seul fichier dans le dossier MOD : voici, dans l'ordre, les étapes qui complètent ou valident ses feuilles.",
  "etape": "Étape",
  "hors": "Hors phase",
  "votre": "Votre rôle",
  "actuelle": "Étape en cours",
  "feuille": "Feuille",
  "lecture": "Lancer l'animation",
  "pause": "Mettre en pause l'animation",
  "passer": "Passer l'animation",
  "avant": "Temps précédent",
  "apres": "Temps suivant"
};
