/**
 * ============================================================================
 *  VUE PHASE 5 (INTÉGRER) — L'EXEMPLE CONCRET FICTIF
 * ============================================================================
 *  Déplacé tel quel depuis l'ancien `js/vues/accueil-exemple.js` vers la page
 *  `phase-5-integrer.html` (section `#exemple-concret`, après la codification
 *  unique et avant le quiz de la phase 5) : structure importée dans l'espace
 *  INNOPIA (Bloc › Module › Objectif › Activité) et contournement d'un bloc
 *  déjà acquis.
 */

import { NOMS } from '../../donnees/innopia.js';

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
 * Monte le bloc « L'exemple concret : ce qui se passe une fois la formation
 * importée (exemple fictif) » dans `conteneur` sur `phase-5-integrer.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte dans la section `#exemple-concret`.
 */
export function monterSchemaExemple(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <div data-anim-schema="exemple-concret">
      <p class="chapeau section-chapeau">
        Une fois la modularisation importée dans l'<strong>${echapperHtml(NOMS.applicationApprenants)}</strong>,
        la formation s'organise en quatre niveaux emboîtés. Sur cet exemple fictif (sans chiffres), lorsqu'un bloc
        est reconnu comme déjà acquis après positionnement et validation de l'équipe pédagogique,
        ce bloc s'éteint et le parcours le contourne — l'allègement porte sur le bloc ou le module,
        jamais sur l'examen ni sur la durée de la formation.
      </p>

      <figure class="schema-cadre">
        <svg
          viewBox="0 0 960 285"
          role="img"
          aria-label="Exemple fictif : la formation importée s'organise en Bloc, Module, Objectif et Activité ; un bloc déjà acquis s'éteint pendant que la route du parcours le contourne vers les blocs à travailler"
          class="schema-svg"
        >
          <text x="24" y="24" font-size="12" font-weight="700" fill="#4E4E60">1. STRUCTURE IMPORTÉE DANS L'${echapperHtml(NOMS.applicationApprenants.toUpperCase())}</text>

          <g transform="translate(24, 40)">
            <g class="exemple-niveau" data-niveau="1">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="var(--couleur-surface-teintee)" stroke="var(--couleur-encre)" stroke-width="2" />
              <text x="97" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--couleur-encre)">Bloc de compétences</text>
              <text x="97" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Ex. fictif : Bloc B</text>
            </g>
          </g>
          <text x="235" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--couleur-encre)">›</text>

          <g transform="translate(252, 40)">
            <g class="exemple-niveau" data-niveau="2">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="var(--couleur-surface-teintee)" stroke="var(--couleur-encre)" stroke-width="2" />
              <text x="97" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--couleur-encre)">Module</text>
              <text x="97" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Ex. fictif : Module B1</text>
            </g>
          </g>
          <text x="463" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--couleur-encre)">›</text>

          <g transform="translate(480, 40)">
            <g class="exemple-niveau" data-niveau="3">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="var(--couleur-surface-teintee)" stroke="var(--couleur-encre)" stroke-width="2" />
              <text x="97" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--couleur-encre)">Objectif</text>
              <text x="97" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Objectif pédagogique</text>
            </g>
          </g>
          <text x="691" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--couleur-encre)">›</text>

          <g transform="translate(708, 40)">
            <g class="exemple-niveau" data-niveau="4">
              <rect x="0" y="0" width="228" height="58" rx="12" fill="var(--couleur-surface-teintee)" stroke="var(--couleur-texte-secondaire)" stroke-width="2" />
              <text x="114" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--couleur-texte-secondaire)">Activité</text>
              <text x="114" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Présentiel ou distanciel</text>
            </g>
          </g>

          <text x="24" y="138" font-size="12" font-weight="700" fill="#4E4E60">2. ADAPTATION VALIDÉE PAR L'ÉQUIPE PÉDAGOGIQUE (EXEMPLE FICTIF)</text>

          <path d="M56 218 L890 218" fill="none" stroke="#E2E2EE" stroke-width="6" stroke-dasharray="6 6" />
          <path
            class="exemple-route-contour"
            d="M56 218 C115 218 145 154 270 154 C395 154 420 218 480 218 L890 218"
            fill="none"
            stroke="var(--couleur-encre)"
            stroke-width="5"
            stroke-linecap="round"
          />

          <circle cx="56" cy="218" r="10" fill="#191929" />
          <text x="56" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="#191929">Départ</text>

          <g transform="translate(174, 184)">
            <g class="exemple-bloc-acquis">
              <rect x="0" y="0" width="192" height="68" rx="12" fill="#F8F8FC" stroke="var(--couleur-texte-secondaire)" stroke-width="2" stroke-dasharray="5 4" />
              <text x="96" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#4E4E60">Bloc A · déjà acquis</text>
              <text x="96" y="49" text-anchor="middle" font-size="11.5" fill="#4E4E60">Contourné (non refait)</text>
            </g>
          </g>

          <g transform="translate(474, 184)">
            <rect x="0" y="0" width="176" height="68" rx="12" fill="#FFFFFF" stroke="var(--couleur-encre)" stroke-width="2.2" />
            <text x="88" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#191929">Bloc B</text>
            <text x="88" y="49" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--couleur-encre)">À travailler</text>
          </g>

          <g transform="translate(678, 184)">
            <rect x="0" y="0" width="176" height="68" rx="12" fill="#FFFFFF" stroke="var(--couleur-encre)" stroke-width="2.2" />
            <text x="88" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#191929">Bloc C</text>
            <text x="88" y="49" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--couleur-encre)">À travailler</text>
          </g>

          <circle cx="894" cy="218" r="11" fill="var(--couleur-succes-texte)" />
          <polyline points="889 218 893 222 900 214" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <text x="894" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--couleur-succes-texte)">Diplôme</text>
        </svg>
        <figcaption class="schema-legende">
          Exemple fictif illustrant le fonctionnement de l'${echapperHtml(NOMS.applicationApprenants)} : un bloc déjà maîtrisé est éteint et contourné après validation humaine.
        </figcaption>
      </figure>
    </div>
  `;
}
