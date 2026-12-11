/**
 * ============================================================================
 *  VUE ACCUEIL — ONGLET 2 : LA ROTATION (STAGE)
 * ============================================================================
 *  Rend le schéma SVG de la rotation (1 semaine école + 2 semaines entreprise)
 *  et de sa répétition en Stages dans l'onglet « 4. ORDONNANCEMENT HORAIRE ».
 */

import { ROTATION } from '../../donnees/rotations.js';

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
 * Contenu de l'onglet 2 : la rotation (appelée « Stage » dans le tableau).
 *
 * @returns {string} HTML du panneau 2.
 */
export function rendrePanneauRotation() {
  return `
    <div
      id="panneau-rotation"
      class="onglets-panneau"
      role="tabpanel"
      aria-labelledby="onglet-rotation"
      tabindex="0"
      data-anim-onglet="rotation"
      hidden
    >
      <h3 class="onglet-panneau-titre">
        La rotation (appelée « ${echapperHtml(ROTATION.nomDansLeTableau)} » dans le tableau)
      </h3>
      <p class="onglet-panneau-intro">${echapperHtml(ROTATION.definition)}</p>

      <figure class="schema-cadre">
        <svg
          viewBox="0 0 960 285"
          role="img"
          aria-label="Une rotation (appelée Stage dans le tableau) dure trois semaines : une semaine à l'école et deux semaines en entreprise. Elle se répète le long de la route et reçoit les modules génériques A, B, C, D dans l'onglet 4. ORDONNANCEMENT HORAIRE"
          class="schema-svg"
        >
          <text x="24" y="24" font-size="12" font-weight="700" fill="#626274">1. DÉCOMPOSITION D'UNE ROTATION (STAGE)</text>

          <g transform="translate(24, 38)">
            <rect x="0" y="0" width="230" height="58" rx="12" fill="#EFEFFE" stroke="#4F46E5" stroke-width="2" />
            <text x="115" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#191929">1 rotation (Stage)</text>
            <text x="115" y="45" text-anchor="middle" font-size="12" font-weight="600" fill="#3730A3">${ROTATION.dureeEnSemaines} semaines</text>
          </g>

          <g stroke="#4F46E5" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <line x1="270" y1="67" x2="314" y2="67" />
            <polyline points="306 60 314 67 306 74" />
          </g>

          <g transform="translate(330, 38)">
            <g class="rotation-piece" data-piece="ecole">
              <rect x="0" y="0" width="196" height="58" rx="12" fill="#EEF0FF" stroke="#4F46E5" stroke-width="2" />
              <text x="98" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#3730A3">${ROTATION.semainesEcole} semaine</text>
              <text x="98" y="45" text-anchor="middle" font-size="12" font-weight="600" fill="#191929">à l'école</text>
            </g>
          </g>

          <text x="546" y="72" text-anchor="middle" font-size="18" font-weight="700" fill="#626274">+</text>

          <g transform="translate(566, 38)">
            <g class="rotation-piece" data-piece="entreprise">
              <rect x="0" y="0" width="370" height="58" rx="12" fill="#EBFAF8" stroke="#0D9488" stroke-width="2" />
              <text x="185" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F665E">${ROTATION.semainesEntreprise} semaines</text>
              <text x="185" y="45" text-anchor="middle" font-size="12" font-weight="600" fill="#191929">en entreprise</text>
            </g>
          </g>

          <text x="24" y="136" font-size="12" font-weight="700" fill="#626274">2. RÉPARTITION DES MODULES DANS L'ONGLET « ${echapperHtml(ROTATION.onglet)} »</text>

          <line x1="24" y1="242" x2="936" y2="242" stroke="#E2E2EE" stroke-width="8" stroke-linecap="round" />
          <line class="rotation-route-trace" x1="24" y1="242" x2="900" y2="242" stroke="#4F46E5" stroke-width="4" stroke-linecap="round" />

          <g transform="translate(24, 152)">
            <g class="rotation-stage" data-stage="1">
              <rect x="0" y="46" width="84" height="34" rx="6" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1.6" />
              <text x="42" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">École</text>
              <rect x="88" y="46" width="154" height="34" rx="6" fill="#EBFAF8" stroke="#0D9488" stroke-width="1.6" />
              <text x="165" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#0F665E">Entreprise</text>
              <text x="121" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#191929">Stage 1</text>
            </g>
            <g class="rotation-module" data-module="A">
              <rect x="6" y="0" width="112" height="34" rx="8" fill="#4F46E5" />
              <text x="62" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module A</text>
            </g>
            <g class="rotation-module" data-module="B">
              <rect x="126" y="0" width="110" height="34" rx="8" fill="#0D9488" />
              <text x="181" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module B</text>
            </g>
          </g>

          <g transform="translate(292, 152)">
            <g class="rotation-stage" data-stage="2">
              <rect x="0" y="46" width="84" height="34" rx="6" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1.6" />
              <text x="42" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">École</text>
              <rect x="88" y="46" width="154" height="34" rx="6" fill="#EBFAF8" stroke="#0D9488" stroke-width="1.6" />
              <text x="165" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#0F665E">Entreprise</text>
              <text x="121" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#191929">Stage 2</text>
            </g>
            <g class="rotation-module" data-module="B2">
              <rect x="6" y="0" width="106" height="34" rx="8" fill="#0D9488" />
              <text x="59" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module B</text>
            </g>
            <g class="rotation-module" data-module="C">
              <rect x="120" y="0" width="116" height="34" rx="8" fill="#0284C7" />
              <text x="178" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module C</text>
            </g>
          </g>

          <g transform="translate(560, 152)">
            <g class="rotation-stage" data-stage="3">
              <rect x="0" y="46" width="84" height="34" rx="6" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1.6" />
              <text x="42" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">École</text>
              <rect x="88" y="46" width="154" height="34" rx="6" fill="#EBFAF8" stroke="#0D9488" stroke-width="1.6" />
              <text x="165" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#0F665E">Entreprise</text>
              <text x="121" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#191929">Stage 3</text>
            </g>
            <g class="rotation-module" data-module="D">
              <rect x="36" y="0" width="166" height="34" rx="8" fill="#9333EA" />
              <text x="119" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module D</text>
            </g>
          </g>

          <g transform="translate(830, 198)">
            <rect x="0" y="0" width="106" height="34" rx="6" fill="#FFFFFF" stroke="#C7C7DA" stroke-width="1.6" stroke-dasharray="4 4" />
            <text x="53" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#626274">Stage suivant…</text>
          </g>
        </svg>
        <figcaption class="schema-legende">
          Illustration générique sans heures ni nombre figé de rotations : chaque formation définit son propre ordonnancement dans l'onglet « ${echapperHtml(ROTATION.onglet)} ».
        </figcaption>
      </figure>
    </div>
  `;
}
