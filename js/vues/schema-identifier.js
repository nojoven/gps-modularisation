/**
 * ============================================================================
 *  VUE ÉCLATÉE PROPRE À LA PHASE 3 (IDENTIFIER) — GPS INNOPIA
 * ============================================================================
 *  1. Construction du dossier RESSOURCES dans Teams (BC / Modules / OP,
 *     PRESENTIEL et DISTANCIEL CAPSULES / NON CAPSULES, sous-dossiers par
 *     discipline) ;
 *  2. Tri des ressources existantes (étape 11) ;
 *  3. Commande de production à partir des feuilles modules (étape 12, mail M6).
 */

import { ROLES } from '../../donnees/processus.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.21';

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
 * Monte la vue éclatée propre à la phase 3 (Identifier).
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
            <h3>Le tri des ressources existantes (étape 11)</h3>
            <p>Le contrôleur qualité vérifie chaque ressource transmise avec la grille de conformité.</p>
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
              <span class="tri-issue-etiquette">Conforme</span>
              <h4>Ressource conforme</h4>
              <p>Validée avec la grille de conformité.</p>
            </div>

            <div class="tri-issue tri-issue-rejet" data-schema-element>
              <span class="tri-issue-etiquette">Rejetée</span>
              <h4>Ressource rejetée avec motif</h4>
              <p>Chaque rejet est motivé.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-3" aria-hidden="true">
            ${pictogrammeSvg('phase-3', { taille: 22 })}
          </span>
          <div>
            <h3>La commande de production (étape 12)</h3>
            <p>
              Le
              <span class="badge-role" style="background-color: ${echapperHtml(couleurRole('pilote'))};">${echapperHtml(libelleRole('pilote'))}</span>
              commande au
              <span class="badge-role" style="background-color: ${echapperHtml(couleurRole('concepteur'))};">${echapperHtml(libelleRole('concepteur'))}</span>
              les <strong>CAPSULES</strong> et <strong>NON CAPSULES</strong> à produire, identifiées dans les feuilles modules du tableau de modularisation à l'étape 6 (mail M6).
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
}
