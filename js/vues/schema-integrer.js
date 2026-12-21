/**
 * ============================================================================
 *  VUE ÉCLATÉE ET SUITE DE FIN DE LA PHASE 5 (INTÉGRER) — GPS INNOPIA
 * ============================================================================
 *  - Alignement des trois occurrences de la codification unique (tableau de
 *    modularisation, tableau d'import, LMS) puis arrivée à destination (20) ;
 *  - Suite de fin sur Intégrer : mention statique `DEPLOIEMENT` (« Et ensuite ? »).
 *    Le logigramme complet et le quiz de toute la route vivent désormais sur
 *    `vue-ensemble.html`.
 */

import { DEPLOIEMENT } from '../../donnees/innopia.js?v=9.36';
import { pictogrammeSvg } from './pictogrammes.js?v=9.36';

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne sûre.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Monte la vue éclatée propre à la phase 5 (Intégrer) :
 * Alignement des trois occurrences de la codification unique (tableau de
 * modularisation, tableau d'import, LMS) puis arrivée à destination (étape 20).
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 */
export function monterSchemaIntegrer(conteneur) {
  if (!conteneur) {
    return;
  }

  const jetons = `
    <span class="alignement-code-puce code-bloc">Code de Bloc 1</span>
    <span class="alignement-code-puce code-module">Code de M1</span>
    <span class="alignement-code-puce code-objectif">Code d'Objectif 1</span>
  `;

  conteneur.innerHTML = `
    <div class="schema-phase-pile" data-anim-schema="integrer">
      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-5" aria-hidden="true">
            ${pictogrammeSvg('phase-5', { taille: 22 })}
          </span>
          <div>
            <h3>La codification unique : trois supports qui doivent s'aligner</h3>
            <p>Avant la mise en exploitation (étape 20), le pilote vérifie que la même codification relie exactement le tableau, l'import et les ressources publiées sur le LMS.</p>
            <p>Chaque bloc, module et objectif pédagogique reçoit un code, défini par la charte d'indexation des ressources.</p>
          </div>
        </div>

        <div class="alignement-codes">
          <div class="alignement-rail" data-code-ligne>
            <div class="alignement-support">
              <span class="alignement-etape">Phases 2 à 4</span>
              <strong>Tableau de modularisation</strong>
            </div>
            <div class="alignement-code-bloc" data-code-jeton>
              ${jetons}
              <span class="alignement-code-etat">Appliqué dès l'étape 4</span>
            </div>
          </div>

          <div class="alignement-rail" data-code-ligne>
            <div class="alignement-support">
              <span class="alignement-etape">Étape 19</span>
              <strong>Tableau d'import (feuille 6)</strong>
            </div>
            <div class="alignement-code-bloc" data-code-jeton>
              ${jetons}
              <span class="alignement-code-etat">Injecté dans l'espace INNOPIA</span>
            </div>
          </div>

          <div class="alignement-rail" data-code-ligne>
            <div class="alignement-support">
              <strong>LMS</strong>
            </div>
            <div class="alignement-code-bloc" data-code-jeton>
              ${jetons}
              <span class="alignement-code-etat">Pointe une ressource publiée</span>
            </div>
          </div>

          <div class="alignement-arrivee" data-schema-element>
            <span class="badge-controle"><span class="losange" aria-hidden="true"></span>Étape 20 · Arrivée</span>
            <div>
              <h4>Mise en exploitation de la formation modularisée</h4>
              <p>Rendu POSI et Formation vérifié, codification identique sur les trois supports, chaque ligne importée reliée à une ressource publiée, puis mail M9 au consortium (copie commanditaire).</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Monte la section de fin spécifique à la page Intégrer :
 * mention statique `DEPLOIEMENT` (« Et ensuite ? », sans schéma ni animation).
 *
 * @param {HTMLElement|null} conteneur Conteneur de suite de fin dans `phase-gabarit.js`.
 */
export function monterSuiteIntegrer(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <!-- Suite hors modularisation (mention unique DEPLOIEMENT, statique) -->
    <section
      id="deploiement-commercial"
      class="section-bande section-fond-page"
      aria-labelledby="titre-deploiement-commercial"
    >
      <div class="conteneur">
        <p class="section-surtitre">Fin du processus de modularisation</p>
        <h2 id="titre-deploiement-commercial">Et ensuite ?</h2>
        <div class="deploiement-relais" aria-hidden="true">
          <div>Formation intégrée<strong>Fin de la modularisation</strong></div>
          <span>→</span>
          <div>Déploiement commercial<strong>Relais à d'autres équipes</strong></div>
        </div>
        <p class="chapeau deploiement-mention">${echapperHtml(DEPLOIEMENT)}</p>
      </div>
    </section>
  `;
}
