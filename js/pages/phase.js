/**
 * ============================================================================
 *  POINT D'ENTRÉE COMMUN DES CINQ PAGES DE PHASE — GPS INNOPIA
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  lit l'attribut `data-phase` de `<body>` et monte le gabarit de phase ainsi
 *  que la vue éclatée et les sections spécifiques correspondantes.
 */

import { initialiserMiseEnPage, rejoindreAncre } from '../vues/mise-en-page.js?v=9.30';
import { phaseParId } from '../logique/navigation.js?v=9.30';
import { construireModeleRoute } from '../logique/route.js?v=9.30';
import { rendreEntreePhase } from '../vues/entree-phase.js?v=9.30';
import { rendreVarianteEntreePhase } from '../vues/route-svg.js?v=9.30';
import { placerMarqueur } from '../animations/phase-entree.js?v=9.30';

/** Configurations éditoriales des cinq pages de phase. */
const CONFIGS_PHASES = Object.freeze({
  cadrer: {
    idPhase: 'cadrer',
    chapeau:
      "Avant de découper la moindre formation, on pose le cadre : décision d'ouverture, préparation de l'espace de travail partagé et réunion de lancement pour que chaque membre sache exactement quel rôle il porte.",
    principeARetenir: {
      titre:
        'On ne démarre pas la modularisation sans fiche de cadrage complète ni temps libéré.',
      texte:
        "Une équipe nommée, des dates de validation déjà posées dans les agendas et un espace unique (Teams, Loop et Planner) évitent les retards qui se répercutent ensuite sur toute la route jusqu'à la mise en exploitation."
    },
    surtitreSectionSpecifique: 'Délais et conditions de réussite',
    titreSectionSpecifique: 'Avant de prendre la route : préparez votre voyage',
    charger: () => import('../vues/avant-depart.js?v=9.30'),
    section: 'monterAvantDePrendreLaRoute',
    titreQuiz: 'Vérifiez vos repères — Phase 1 : Cadrer'
  },
  concevoir: {
    idPhase: 'concevoir',
    chapeau:
      "Du référentiel de certification au tableau de modularisation complet : cinq étapes et deux postes de contrôle (étapes 5 et 8) pour découper la formation en blocs, modules, objectifs et questions de positionnement.",
    principeARetenir: {
      titre:
        "Double validation obligatoire : on ne passe pas au recensement tant que le tableau n'est pas validé aux étapes 5 et 8.",
      texte:
        "Les sorties des prompts sont toujours relues : l'expert métier valide la pertinence technique (feuilles 2, 3 et 4) à l'étape 5, puis le pilote de programme atteste la complétude et la cohérence de toutes les feuilles (sauf 6) à l'étape 8."
    },
    surtitreSectionSpecifique: 'Vue éclatée de la conception',
    titreSectionSpecifique: 'Du référentiel au tableau de modularisation',
    charger: () => import('../vues/schema-concevoir.js?v=9.30'),
    section: 'monterSchemaConcevoir',
    titreQuiz: 'Vérifiez vos repères — Phase 2 : Concevoir'
  },
  identifier: {
    idPhase: 'identifier',
    chapeau:
      "Avant de produire quoi que ce soit de nouveau, on recense, on range et on contrôle ce qui existe déjà : quatre étapes et un poste de contrôle (étape 11) pour ne commander que l'indispensable.",
    principeARetenir: {
      titre:
        "L'existant conforme est réutilisé ; la commande porte sur les ressources à produire des feuilles modules.",
      texte:
        "Un dossier RESSOURCES bien rangé par BC, Modules et OP et un tri rigoureux à l'étape 11 (grille de conformité) permettent de mesurer la part de l'existant réutilisée, et donc de dimensionner la production."
    },
    surtitreSectionSpecifique: 'Vue éclatée du recensement',
    titreSectionSpecifique: 'Le dossier RESSOURCES et le tri avant commande',
    charger: () => import('../vues/schema-identifier.js?v=9.30'),
    section: 'monterSchemaIdentifier',
    titreQuiz: 'Vérifiez vos repères — Phase 3 : Identifier'
  },
  produire: {
    idPhase: 'produire',
    chapeau:
      "Les ressources digitales commandées sont conçues, testées en bac à sable, recettées par l'équipe pédagogique, ajustées puis publiées définitivement au catalogue régional.",
    principeARetenir: {
      titre:
        "Une ressource n'est publiée définitivement qu'après recettage en bac à sable et traitement de chaque commentaire.",
      texte:
        "Le recettage de l'étape 15 dans le LMS (avec la feuille 04 de la grille qualité) garantit la pertinence pédagogique des CAPSULES et NON CAPSULES avant leur mise en ligne dans les parcours."
    },
    surtitreSectionSpecifique: 'Vue éclatée de la production',
    titreSectionSpecifique: 'Bac à sable, recettage, ajustement et publication',
    charger: () => import('../vues/schema-produire.js?v=9.30'),
    section: 'monterSchemaProduire',
    titreQuiz: 'Vérifiez vos repères — Phase 4 : Produire'
  },
  integrer: {
    idPhase: 'integrer',
    chapeau:
      "La dernière ligne droite jusqu'à la mise en exploitation : clôture de l'ingénierie (étape 18), import dans l'espace INNOPIA (étape 19) et vérification finale de l'alignement des codes et des ressources (étape 20).",
    principeARetenir: {
      titre:
        'Un seul code partagé entre le tableau, la feuille 6 et le LMS, et chaque ligne reliée à une ressource publiée.',
      texte:
        "La mise en exploitation n'est annoncée au consortium (mail M9) qu'une fois le rendu POSI et Formation vérifié dans l'espace INNOPIA et la codification confirmée sans erreur."
    },
    surtitreSectionSpecifique: "Vue éclatée de l'intégration",
    titreSectionSpecifique: 'Alignement de la codification unique et arrivée',
    charger: () => import('../vues/schema-integrer.js?v=9.30'),
    section: 'monterSchemaIntegrer',
    titreQuiz: 'Vérifiez vos repères — Phase 5 : Intégrer'
  }
});

const ANCRES_DEPLACEES_INTEGRER = new Set([
  '#logigramme-complet',
  '#titre-logigramme-complet',
  '#hote-logigramme-complet',
  '#quiz-toute-la-route',
  '#hote-quiz-toute-la-route'
]);

const idPhase = document.body?.dataset?.phase;

const redirigerSiAncreDeplaceeIntegrer = () => {
  if (idPhase !== 'integrer') {
    return false;
  }
  const ancre = window.location.hash;
  if (ANCRES_DEPLACEES_INTEGRER.has(ancre)) {
    window.location.replace(`vue-ensemble.html${ancre}`);
    return true;
  }
  return false;
};

const redirectionEnCours = redirigerSiAncreDeplaceeIntegrer();
window.addEventListener('hashchange', redirigerSiAncreDeplaceeIntegrer);

const config = idPhase ? CONFIGS_PHASES[idPhase] : null;

if (!redirectionEnCours && config) {
  const navigation = initialiserMiseEnPage({ pageCourante: config.idPhase });
  const racine = document.getElementById('page-phase-racine');
  const phase = phaseParId(idPhase);
  racine.innerHTML = rendreEntreePhase(phase, config.chapeau);
  const modele = construireModeleRoute({ phaseActive: idPhase, mode: 'horizontale' });
  rendreVarianteEntreePhase(document.getElementById('route-entree-phase'), modele);
  placerMarqueur(racine, phase.numero);

  const [{ monterPagePhase }, vue, exemple] = await Promise.all([
    import('../vues/phase-gabarit.js?v=9.30'),
    config.charger(),
    idPhase === 'integrer' ? import('../vues/schema-exemple.js?v=9.30') : null
  ]);
  monterPagePhase({
    ...config,
    monterSectionSpecifique: vue[config.section],
    monterSuiteFin: vue.monterSuiteIntegrer,
    monterExempleConcret: exemple?.monterSchemaExemple
  });
  rejoindreAncre(navigation);
}
