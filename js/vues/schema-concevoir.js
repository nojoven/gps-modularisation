/**
 * ============================================================================
 *  VUE ÉCLATÉE PROPRE À LA PHASE 2 (CONCEVOIR) — GPS INNOPIA
 * ============================================================================
 *  Découpage « Référentiel → Blocs de compétences → Modules → Objectifs »
 *  et ouverture du tableau de modularisation en ses feuilles (exclusivement
 *  les libellés de `donnees/processus.js` et `donnees/kit.js`, sans volume
 *  horaire ni nombre de rotations).
 */

import { ROLES } from '../../donnees/processus.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.17';

/**
 * Retourne la couleur officielle d'un rôle depuis `donnees/processus.js`.
 *
 * @param {string} idRole Identifiant du rôle.
 * @returns {string} Couleur hexadécimale officielle.
 */
function couleurRole(idRole) {
  return ROLES.find((r) => r.id === idRole)?.couleur ?? '#EFEFFE';
}

/**
 * Retourne le libellé officiel d'un rôle depuis `donnees/processus.js`.
 *
 * @param {string} idRole Identifiant du rôle.
 * @returns {string} Libellé officiel.
 */
function libelleRole(idRole) {
  return ROLES.find((r) => r.id === idRole)?.libelle ?? '';
}

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne échappée.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Feuilles du tableau de modularisation, reprises strictement telles qu'elles
 * figurent dans `donnees/processus.js` et `donnees/kit.js` (sans aucun chiffre
 * d'heures ni de rotations).
 */
const FEUILLES_TABLEAU = Object.freeze([
  {
    etapes: 'Étape 1 (rappel Cadrer)',
    etapeNum: 1,
    roleId: 'commanditaire',
    controle: false,
    nom: 'Feuilles 0 (Cadrage parcours) et 1 (Répartition volumes horaires par discipline)',
    detail: 'Renseignées au cadrage puis déposées dans le dossier MOD Teams (étape 2).'
  },
  {
    etapes: 'Étape 4',
    etapeNum: 4,
    roleId: 'ingenieur',
    controle: false,
    nom: '2. Synoptique · 3. Croisé compétences · 4. Ordonnancement du parcours',
    detail: 'Le prompt Modularisation part du référentiel ; le prompt Ordonnancement part du synoptique.'
  },
  {
    etapes: 'Étape 5 · Poste de contrôle',
    etapeNum: 5,
    roleId: 'expert',
    controle: true,
    nom: 'Validation métier des feuilles 2, 3 et 4',
    detail: 'Pertinence technique vérifiée et ajustements tracés avant le travail des formateurs.'
  },
  {
    etapes: 'Étape 6',
    etapeNum: 6,
    roleId: 'equipe',
    controle: false,
    nom: '1 feuille par module · 5. Synthèse Prérequis · 1 feuille POSI par module · 1 feuille EVAL par module',
    detail: 'Modalité, contenus associés, ressources (existantes ou à produire), questions POSI et EVAL.'
  },
  {
    etapes: 'Étape 7',
    etapeNum: 7,
    roleId: 'ingenieur',
    controle: false,
    nom: 'Réajustement des feuilles 2 : Synoptique et 4 : Ordonnancement (Tableau complet)',
    detail: "Cohérence et complétude d'ensemble vérifiées après l'ingénierie pédagogique."
  },
  {
    etapes: 'Étape 8 · Poste de contrôle',
    etapeNum: 8,
    roleId: 'pilote',
    controle: true,
    nom: 'Tableau validé (toutes les feuilles sauf 6)',
    detail: 'Validation qualité et conformité règlementaire avant de recenser les ressources.'
  },
  {
    etapes: 'Étape 19 (phase Intégrer)',
    etapeNum: 19,
    roleId: 'admin',
    controle: false,
    nom: "Feuille 6 : tableau d'import Formation",
    detail: "Complétée et importée dans l'espace INNOPIA lors de la phase Intégrer."
  }
]);

/**
 * Monte la vue éclatée propre à la phase 2 (Concevoir) :
 * 1. Découpage en quatre niveaux (Référentiel → Blocs de compétences → Modules → Objectifs) ;
 * 2. Ouverture du tableau de modularisation feuille par feuille, éclairée par étape.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 */
export function monterSchemaConcevoir(conteneur) {
  if (!conteneur) {
    return;
  }

  const niveaux = [
    {
      rang: '01',
      titre: 'Référentiel',
      texte: 'Le référentiel complet du diplôme visé : activités, compétences et évaluation.'
    },
    {
      rang: '02',
      titre: 'Blocs de compétences',
      texte: 'Chaque bloc du référentiel est isolé sans perdre le lien avec la certification.'
    },
    {
      rang: '03',
      titre: 'Modules',
      texte: 'Chaque bloc est découpé en modules ordonnancés dans le parcours.'
    },
    {
      rang: '04',
      titre: 'Objectifs',
      texte: 'Chaque module se précise en objectifs pédagogiques, modalités, contenus et ressources.'
    }
  ];

  const niveauxHtml = niveaux
    .map(
      (n, idx) => `
      <div class="schema-niveau" data-schema-element>
        <span class="schema-niveau-rang">${n.rang}</span>
        <h4 class="schema-niveau-titre">${echapperHtml(n.titre)}</h4>
        <p class="schema-niveau-texte">${echapperHtml(n.texte)}</p>
      </div>
      ${
        idx < niveaux.length - 1
          ? `<div class="schema-fleche-flux" aria-hidden="true">
               <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                 <line x1="4" y1="14" x2="21" y2="14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                 <polyline points="15 8 22 14 15 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
               </svg>
             </div>`
          : ''
      }`
    )
    .join('');

  const feuillesHtml = FEUILLES_TABLEAU.map(
    (f) => `
      <li
        class="tableau-feuille-item${f.controle ? ' est-controle' : ''}${f.etapeNum === 1 || f.etapeNum === 19 ? ' est-hors-phase' : ''}"
        data-schema-feuille
      >
        <div class="tableau-feuille-onglet">
          ${f.controle ? '<span class="losange" aria-hidden="true"></span>' : ''}
          <span class="tableau-feuille-etape">${echapperHtml(f.etapes)}</span>
          <span class="badge-role" style="background-color: ${echapperHtml(couleurRole(f.roleId))};">
            ${echapperHtml(libelleRole(f.roleId))}
          </span>
        </div>
        <div class="tableau-feuille-corps">
          <p class="tableau-feuille-nom">${echapperHtml(f.nom)}</p>
          <p class="tableau-feuille-detail">${echapperHtml(f.detail)}</p>
        </div>
      </li>
    `
  ).join('');

  conteneur.innerHTML = `
    <div class="schema-phase-pile" data-anim-schema="concevoir">
      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-2" aria-hidden="true">
            ${pictogrammeSvg('phase-2', { taille: 22 })}
          </span>
          <div>
            <h3>Du référentiel aux objectifs pédagogiques</h3>
            <p>La phase Concevoir décompose la formation en quatre niveaux emboîtés, sans jamais perdre la couverture du référentiel.</p>
          </div>
        </div>
        <div class="schema-niveaux-grille" role="list" aria-label="Quatre niveaux de découpage de la formation">
          ${niveauxHtml}
        </div>
      </div>

      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-2" aria-hidden="true">
            ${pictogrammeSvg('guide', { taille: 22 })}
          </span>
          <div>
            <h3>Le tableau de modularisation, feuille par feuille</h3>
            <p>Un seul fichier dans le dossier MOD : voici, dans l'ordre, les étapes qui complètent ou valident ses feuilles.</p>
          </div>
        </div>

        <ol class="tableau-feuilles-liste" aria-label="Feuilles du tableau de modularisation et étapes qui les remplissent ou les valident">
          ${feuillesHtml}
        </ol>
      </div>
    </div>
  `;
}
