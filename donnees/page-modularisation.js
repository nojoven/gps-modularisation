/**
 * ============================================================================
 *  DONNÉES DE LA PAGE « LA MODULARISATION » (modularisation.html)
 * ============================================================================
 *  Source : site base44 innopia-route-map, relevé sur capture, validé par
 *  Cadaysi le 12/12/2026.
 *
 *  Centralise mot pour mot l'ensemble des textes propres à `modularisation.html`
 *  avec les corrections de la référente du projet au lot 17.
 *  Les plages, nombres d'étapes, postes de contrôle et rôles
 *  restent calculés depuis `donnees/processus.js`.
 */

/** Entrée de la page « La modularisation » et carte « Fiche de route ». */
export const ENTREE_MODULARISATION = Object.freeze({
  surtitre: 'INNOPIA · GPS de la modularisation',
  titre: 'Votre destination : une formation individualisable.',
  chapeau:
    "Découvrez comment transformer votre formation, mobiliser votre équipe et conduire votre projet de modularisation jusqu'à sa mise en exploitation.",
  actionPrincipale: Object.freeze({
    libelle: 'Commencer mon itinéraire →',
    href: '#route-et-role'
  }),
  actionSecondaire: Object.freeze({
    libelle: 'Explorer le processus',
    href: 'vue-ensemble.html'
  }),
  ficheRoute: Object.freeze({
    titre: 'Fiche de route',
    etapes: Object.freeze([
      Object.freeze({
        type: 'depart',
        etiquette: 'Départ',
        valeur: 'La formation existante'
      }),
      Object.freeze({
        type: 'itineraire',
        etiquette: 'Itinéraire',
        valeur: '5 phases · 20 étapes · 6 postes de contrôle'
      }),
      Object.freeze({
        type: 'arrivee',
        etiquette: 'Arrivée',
        valeur: 'Une formation modularisée, validée, exploitable'
      })
    ]),
    regleControle:
      "Un recalcul d'itinéraire ne contourne jamais un poste de contrôle."
  })
});

/** Section « Quatre raisons de transformer une formation ». */
export const QUATRE_RAISONS = Object.freeze({
  surtitre: 'Pourquoi modulariser ?',
  titre: 'Quatre raisons de transformer une formation',
  cartes: Object.freeze([
    Object.freeze({
      id: 'acquis',
      picto: 'raison-acquis',
      teinte: 1,
      titre: 'Reconnaître les acquis',
      texte: 'Ne pas faire réapprendre une compétence déjà maîtrisée.'
    }),
    Object.freeze({
      id: 'besoins',
      picto: 'raison-besoins',
      teinte: 2,
      titre: 'Répondre aux besoins réels',
      texte:
        'Concentrer les apprentissages sur les compétences à acquérir ou à renforcer.'
    }),
    Object.freeze({
      id: 'mutualiser',
      picto: 'raison-mutualiser',
      teinte: 3,
      titre: 'Mutualiser les ressources',
      texte:
        "Partager les ressources entre les centres et réutiliser l'existant avant de produire."
    }),
    Object.freeze({
      id: 'pratiques',
      picto: 'raison-pratiques',
      teinte: 4,
      titre: 'Transformer nos pratiques',
      texte:
        "Passer progressivement d'une logique de programme standard à une organisation pédagogique individualisable."
    })
  ])
});

const LIGNE_INITIALE = Object.freeze(Array(6).fill('a-suivre'));

/** Section « Modulariser ne veut pas dire découper des cours » (`#comprendre-modularisation`). */
export const PARCOURS_ADAPTE = Object.freeze({
  surtitre: 'Comprendre en une animation',
  titre: 'Modulariser ne veut pas dire découper des cours',
  chapeau:
    "Modulariser consiste à organiser la formation pour permettre un parcours adapté, sans jamais renoncer aux exigences de la certification.",
  legendeVisuel:
    'Des parcours différents à destination de la même certification.',
  titreAnimation: 'Du parcours unique au parcours adapté',
  badgeInitial: 'Parcours unique · 6 modules obligatoires',
  badgeFictif: 'exemple fictif',
  // Présentation de référence, §5 : "Chaque module a ses compétences, sa durée, sa place dans le parcours, ses objectifs, ses modalités de positionnement et d'évaluation." La durée est omise, car le site n'affiche aucune durée ; la place dans le parcours est montrée par la position du module dans le réseau.
  couchesModule: Object.freeze(['Compétences', 'Objectifs', 'Positionnement', 'Évaluation']),
  // Garde-fou du quatrième temps, conservé indépendamment des cartes retirées de l’accueil.
  gardeFou: 'Le contenu change, pas le diplôme.',
  titreItineraires: "Itinéraires validés par l'équipe pédagogique",
  scenario: Object.freeze([
    { propose: false, reseau: false, certification: false, lignes: [LIGNE_INITIALE, LIGNE_INITIALE, LIGNE_INITIALE] },
    { propose: false, reseau: true, certification: false, lignes: [LIGNE_INITIALE, LIGNE_INITIALE, LIGNE_INITIALE] },
    {
      propose: false, reseau: true,
      certification: false,
      lignes: [
        ['acquis-constate', 'acquis-constate', 'a-renforcer', 'a-suivre', 'a-suivre', 'a-suivre'],
        ['a-suivre', 'a-renforcer', 'a-suivre', 'acquis-constate', 'a-suivre', 'a-renforcer'],
        ['acquis-constate', 'a-suivre', 'a-suivre', 'acquis-constate', 'acquis-constate', 'a-suivre']
      ]
    },
    {
      propose: true, reseau: true,
      certification: false,
      lignes: [
        ['acquis-constate', 'acquis-constate', 'a-renforcer', 'a-suivre', 'a-suivre', 'a-suivre'],
        ['a-suivre', 'a-renforcer', 'a-suivre', 'acquis-constate', 'a-suivre', 'a-renforcer'],
        ['acquis-constate', 'a-suivre', 'a-suivre', 'acquis-constate', 'acquis-constate', 'a-suivre']
      ]
    },
    {
      propose: false, reseau: true,
      certification: true,
      lignes: [
        ['non-suivi', 'non-suivi', 'a-renforcer', 'a-suivre', 'a-suivre', 'a-suivre'],
        ['acquis-constate', 'a-renforcer', 'a-suivre', 'non-suivi', 'a-suivre', 'a-renforcer'],
        ['non-suivi', 'a-suivre', 'a-suivre', 'non-suivi', 'non-suivi', 'a-suivre']
      ]
    }
  ]),
  apprenants: Object.freeze(['Apprenant 1', 'Apprenant 2', 'Apprenant 3']),
  modules: Object.freeze(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']),
  etats: Object.freeze([
    Object.freeze({
      id: 'a-suivre',
      libelle: 'à suivre',
      picto: 'etat-suivre'
    }),
    Object.freeze({
      id: 'acquis-constate',
      libelle: 'acquis constaté',
      picto: 'etat-acquis'
    }),
    Object.freeze({
      id: 'a-renforcer',
      libelle: 'à renforcer',
      picto: 'etat-renforcer'
    }),
    Object.freeze({
      id: 'non-suivi',
      libelle: 'non suivi (acquis validé)',
      picto: 'etat-non-suivi'
    })
  ]),
  temps: Object.freeze([
    'Situation initiale. Trois apprenants suivent le même parcours, avec les mêmes points de passage.',
    'Modulariser : construire le réseau. Les compétences du référentiel sont organisées en blocs et en modules reliés entre eux.',
    "Positionner : identifier le point de départ. On repère ce que chaque apprenant maîtrise déjà, ce qu'il doit renforcer et ce qu'il doit acquérir.",
    "Individualiser : définir l'itinéraire adapté. Chaque parcours ne retient que les modules nécessaires — dans le respect du référentiel et des prérequis.",
    "Accompagner : suivre et ajuster. L'équipe pédagogique valide le parcours et suit la progression ; l'itinéraire peut être ajusté en cours de route."
  ]),
  note:
    "Représentation pédagogique fictive. L'équipe pédagogique valide chaque parcours ; l'allègement d'un module ne dispense jamais des épreuves certificatives, et INNOPIA ne réduit pas la durée des formations."
});

/** Titres des sections qui entourent « Votre mission ». */
export const TITRE_POSTURE = 'Nouvelle posture';
export const TITRE_ROUTE_ET_ROLE = 'Les cinq phases et le rôle que vous jouerez';

/** Descriptions des cinq phases affichées dans les cartes existantes de la route. */
export const DESCRIPTIONS_PHASES = Object.freeze({
  cadrer:
    "Préparer le voyage : définir la destination, réunir l'équipage, préparer les documents et poser les dates des validations.",
  concevoir:
    'Construire le réseau pédagogique : organiser les compétences, les modules, les objectifs, les prérequis, les modalités et les évaluations.',
  identifier:
    'Identifier les ressources existantes, vérifier leur conformité et déterminer ce qui manque.',
  produire:
    'Produire, tester, corriger et publier les ressources pédagogiques nécessaires.',
  integrer:
    "Finaliser l'ingénierie, intégrer la formation dans l'espace INNOPIA et vérifier son fonctionnement avant la mise en exploitation."
});

/** Section « Votre mission » (avant la route et les rôles). */
export const MISSION_MODULARISATION = Object.freeze({
  surtitre: 'Votre mission',
  titre: 'Préparer la transformation de votre formation',
  paragraphe:
    "En tant que responsable de filière, vous allez préparer la transformation de votre formation. Pour réussir, vous devez connaître l'itinéraire, les acteurs, les postes de contrôle et les conditions d'arrivée.",
  // L'encart « Repère important » de la section des rôles indique déjà qu'être responsable
  // de filière n'équivaut pas automatiquement à occuper le rôle de pilote de programme :
  // on ne conserve ici que la seconde phrase validée.
  encartEtiquette: 'À savoir :',
  encartTexte:
    "À l'étape 1, le commanditaire nomme le chef de projet et constitue l'équipe projet.",
  lienRoles: Object.freeze({
    libelle: 'Trouver mon rôle sur la route ↓',
    href: '#route-et-role'
  }),
  visuels: Object.freeze([
    Object.freeze({
      id: 'carte-formation',
      titre: 'Carte de formation',
      description: 'La formation découpée en blocs et modules reliés.'
    }),
    Object.freeze({
      id: 'carte-parcours',
      titre: 'Carte de parcours',
      description: 'Des itinéraires différents vers la même certification.'
    })
  ])
});

/** Raisons de suivre la route, validées le 21/12/2026. */
export const REPERES_ROUTE = Object.freeze([
  {
    picto: 'role',
    texte: "Chacun sait ce qui lui revient : personne ne refait le travail d'un autre."
  },
  {
    picto: 'alerte',
    texte: 'Chaque étape attend la précédente : un retard décale toutes les suivantes.',
    lien: "Voir l'effet d'un retard"
  },
  {
    picto: 'controle',
    texte: 'Un poste de contrôle se franchit par une réponse écrite : le silence ne vaut pas validation.'
  }
]);
