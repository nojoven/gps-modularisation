/** Décisions et validations des fiches de rôle. Les sources restent internes.
 * Une liste vide signifie qu'aucune décision n'est attribuée. Une responsabilité
 * de relecture n'est pas une décision. Une valeur null ne produit aucun affichage.
 */
export const DECISIONS_PAR_ROLE = {
  commanditaire: [
    {
      texte: "Décide l'ouverture de la formation modularisée et en fixe le cadre : l'intitulé, le nombre et le type de parcours, la date d'ouverture envisagée, un ou plusieurs sites, le chef de projet, l'équipe projet et la répartition des volumes horaires par discipline.",
      source: "Excel, étape 1"
    }
  ],
  pilote: [
    {
      texte: "Valide, valide avec réserves ou refuse, par écrit, aux postes de contrôle des étapes 8 et 20.",
      source: "Kit, §4, règle 5 ; Excel, étapes 8 et 20"
    },
    {
      texte: "Valide la fin de la phase d'ingénierie (étape 18).",
      source: "Excel, étape 18"
    },
    {
      texte: "Fait trancher l'équipe en réunion de lancement (étape 3).",
      source: "Kit, §3"
    },
    {
      texte: "Relance un valideur qui ne répond pas dans le délai convenu, puis alerte le COPROJ.",
      source: "Kit, §4, règle 5"
    }
  ],
  ingenieur: [
    {
      responsabilite: "Relit et corrige les sorties des prompts Modularisation et Ordonnancement, et en reste responsable.",
      source: "Kit, §4, règle 6"
    }
  ],
  expert: [
    {
      texte: "Valide, valide avec réserves ou refuse, par écrit, les feuilles 2, 3 et 4 du tableau de modularisation (étape 5).",
      source: "Kit, §4, règle 5 ; Excel, étape 5"
    }
  ],
  equipe: [
    {
      texte: "Pour chaque objectif, précise la modalité, les contenus associés et les ressources, existantes ou à produire (étape 6).",
      source: "Excel, étape 6"
    },
    {
      texte: "Détermine le nombre d'heures EG intégré aux modules et non intégré (étape 6).",
      source: "Excel, étape 6"
    },
    {
      texte: "Valide, valide avec réserves ou refuse, par écrit, au recettage des ressources produites (étape 15).",
      source: "Kit, §4, règle 5 et §6"
    }
  ],
  controleur: [
    {
      texte: "Déclare chaque ressource existante conforme, ou la rejette avec motif (étape 11).",
      source: "Kit, §5, étape 11"
    }
  ],
  concepteur: [
    {
      responsabilite: "Relit et corrige les sorties du prompt Digitalisation, et en reste responsable.",
      source: "Kit, §4, règle 6"
    }
  ],
  lms: [],
  admin: []
};

const SANS_POSTE = {
  texte: "Aucun poste de contrôle à cette étape. On passe la main quand le critère de sortie est rempli.",
  source: "Kit, §5, introduction"
};
const POSTE = {
  texte: "vous êtes le valideur.",
  source: "Excel et logigramme"
};

export const VALIDATION_PAR_ETAPE = {
  1: SANS_POSTE,
  2: SANS_POSTE,
  3: SANS_POSTE,
  4: {
    texte: "Expert métier (étape 5), puis pilote de programme (étape 8)",
    source: "Excel, étapes 5 et 8"
  },
  5: POSTE,
  6: { texte: "Pilote de programme (étape 8)", source: "Excel, étape 8" },
  7: { texte: "Pilote de programme (étape 8)", source: "Excel, étape 8" },
  8: POSTE,
  9: SANS_POSTE,
  10: { texte: "Contrôleur qualité pédagogique (étape 11)", source: "Excel, étape 11" },
  11: POSTE,
  12: SANS_POSTE,
  13: {
    texte: "Recette croisée entre concepteurs, puis équipe pédagogique (étape 15)",
    source: "Kit, §5, étape 13 ; Excel, étape 15"
  },
  14: SANS_POSTE,
  15: POSTE,
  16: null,
  17: { texte: "Pilote de programme (étape 18)", source: "Excel, étape 18" },
  18: POSTE,
  19: { texte: "Pilote de programme (étape 20)", source: "Excel, étape 20" },
  20: POSTE
};

export const AU_DESSUS_PAR_ROLE = {
  commanditaire: null,
  pilote: null,
  ingenieur: null,
  expert: null,
  equipe: null,
  controleur: null,
  concepteur: null,
  lms: null,
  admin: null
};
