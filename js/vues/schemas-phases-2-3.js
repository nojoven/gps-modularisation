/**
 * ============================================================================
 *  VUES ÉCLATÉES PROPRES AUX PHASES 2 (CONCEVOIR) ET 3 (IDENTIFIER)
 * ============================================================================
 *  - Concevoir : découpage « Référentiel → Blocs de compétences → Modules →
 *    Objectifs » et ouverture du tableau de modularisation en ses feuilles
 *    (exclusivement les libellés de `donnees/processus.js` et `donnees/kit.js`,
 *    sans volume horaire ni nombre de rotations).
 *  - Identifier : construction du dossier RESSOURCES (BC / Modules / OP,
 *    PRESENTIEL et DISTANCIEL CAPSULES / NON CAPSULES) puis tri entre
 *    l'existant validé (étape 11) et la commande à produire (étape 12).
 */

import { ROLES } from '../../donnees/processus.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.4';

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
    detail: 'Renseignées à partir du référentiel avec les prompts Modularisation et Ordonnancement.'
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
    nom: '1 feuille par module · 1 feuille Synthèse Prérequis · 1 feuille POSI par module · 1 feuille EVAL par module',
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
    detail: "Complétée et importée dans l'application INNOPIA lors de la phase Intégrer."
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
            <p>Un seul fichier dans le dossier MOD : chaque étape complète ou valide des feuilles précises, dans l'ordre.</p>
          </div>
        </div>

        <ol class="tableau-feuilles-liste" aria-label="Feuilles du tableau de modularisation et étapes qui les remplissent">
          ${feuillesHtml}
        </ol>
      </div>
    </div>
  `;
}

/**
 * Monte la vue éclatée propre à la phase 3 (Identifier) :
 * 1. Construction du dossier RESSOURCES dans Teams (BC / Modules / OP, PRESENTIEL,
 *    DISTANCIEL CAPSULES et NON CAPSULES, sous-dossiers par discipline) ;
 * 2. Tri à l'étape 11 entre l'existant validé et ce qui est commandé à l'étape 12.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 */
export function monterSchemaIdentifier(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <div class="schema-phase-pile" data-anim-schema="identifier">
      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-3" aria-hidden="true">
            ${pictogrammeSvg('phase-3', { taille: 22 })}
          </span>
          <div>
            <h3>Le dossier RESSOURCES dans Teams (étapes 9 et 10)</h3>
            <p>Le pilote crée l'arborescence et interroge le catalogue régional ; l'équipe pédagogique y dépose les contenus existants au bon endroit.</p>
          </div>
        </div>

        <div class="arbo-ressources" aria-label="Arborescence du dossier RESSOURCES">
          <div class="arbo-noeud arbo-racine" data-schema-element>
            <span class="arbo-etiquette">Étape 9</span>
            <strong>Dossier RESSOURCES (Teams)</strong>
          </div>

          <div class="arbo-connecteur" aria-hidden="true">
            <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
              <line x1="12" y1="0" x2="12" y2="28" stroke="currentColor" stroke-width="2.4" />
              <polyline points="6 22 12 29 18 22" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>

          <div class="arbo-noeud arbo-tronc" data-schema-element>
            <span class="arbo-etiquette">Rangement imposé</span>
            <strong>BC / Modules / OP</strong>
            <span class="arbo-sous">Un dossier par bloc de compétences, module puis objectif pédagogique.</span>
          </div>

          <div class="arbo-branches">
            <div class="arbo-branche" data-schema-element>
              <span class="arbo-etiquette">Modalité présentielle</span>
              <strong>PRESENTIEL</strong>
              <p>Pour mise à disposition, si besoin.</p>
            </div>

            <div class="arbo-branche arbo-branche-distanciel" data-schema-element>
              <span class="arbo-etiquette">Modalité distancielle</span>
              <strong>DISTANCIEL</strong>
              <div class="arbo-sous-dossiers">
                <div class="arbo-feuille">
                  <strong>CAPSULES</strong>
                  <span>Sous-dossiers par discipline</span>
                </div>
                <div class="arbo-feuille">
                  <strong>NON CAPSULES</strong>
                  <span>Sous-dossiers par discipline</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-3" aria-hidden="true">
            ${pictogrammeSvg('controle', { taille: 22 })}
          </span>
          <div>
            <h3>Le tri : existant validé ou ressource à commander (étapes 11 et 12)</h3>
            <p>Le contrôleur qualité vérifie chaque ressource transmise avec la grille de conformité avant toute commande de production.</p>
          </div>
        </div>

        <div class="tri-ressources-grille">
          <div class="tri-entree" data-schema-element>
            <span class="badge-controle"><span class="losange" aria-hidden="true"></span>Étape 11 · Poste de contrôle</span>
            <h4>Grille de conformité de ressource pédagogique</h4>
            <p>
              Portée par le
              <span class="badge-role" style="background-color: ${echapperHtml(couleurRole('controleur'))};">
                ${echapperHtml(libelleRole('controleur'))}
              </span>
              : chaque ressource est conforme, ou rejetée avec motif.
            </p>
          </div>

          <div class="tri-sorties">
            <div class="tri-issue tri-issue-valide" data-schema-element>
              <span class="tri-issue-etiquette">Existant validé</span>
              <h4>Ressource conforme conservée</h4>
              <p>Réutilisée telle quelle dans le parcours : elle ne part pas en commande de production.</p>
            </div>

            <div class="tri-issue tri-issue-commande" data-schema-element>
              <span class="tri-issue-etiquette">À produire · Étape 12</span>
              <h4>Commande de production (mail M6)</h4>
              <p>
                Le
                <span class="badge-role" style="background-color: ${echapperHtml(couleurRole('pilote'))};">
                  ${echapperHtml(libelleRole('pilote'))}
                </span>
                envoie la liste des <strong>CAPSULES</strong> et <strong>NON CAPSULES</strong> à produire au
                <span class="badge-role" style="background-color: ${echapperHtml(couleurRole('concepteur'))};">${echapperHtml(libelleRole('concepteur'))}</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
