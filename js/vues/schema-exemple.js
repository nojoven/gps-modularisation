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

import { NOMS } from '../../donnees/innopia.js?v=9.33';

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

// Les deux formats partagent exactement les mêmes libellés, dans l'ordre de lecture.
const EXEMPLE = {
  structure: `1. STRUCTURE IMPORTÉE DANS L'${NOMS.applicationApprenants.toUpperCase()}`,
  bloc: `Bloc de compétences`,
  exempleBloc: `Ex. fictif : Bloc B`,
  suite: `›`,
  module: `Module`,
  exempleModule: `Ex. fictif : Module B1`,
  objectif: `Objectif`,
  exempleObjectif: `Objectif pédagogique`,
  activite: `Activité`,
  exempleActivite: `Présentiel ou distanciel`,
  adaptation: `2. ADAPTATION VALIDÉE PAR L'ÉQUIPE PÉDAGOGIQUE (EXEMPLE FICTIF)`,
  depart: `Départ`,
  acquis: `Bloc A · déjà acquis`,
  contourne: `Contourné (non refait)`,
  blocB: `Bloc B`,
  travail: `À travailler`,
  blocC: `Bloc C`,
  diplome: `Diplôme`
};

function exempleMobile() {
  const niveaux = [
    [EXEMPLE.bloc, EXEMPLE.exempleBloc],
    [EXEMPLE.module, EXEMPLE.exempleModule],
    [EXEMPLE.objectif, EXEMPLE.exempleObjectif],
    [EXEMPLE.activite, EXEMPLE.exempleActivite]
  ];
  const parcours = [
    [EXEMPLE.depart],
    [EXEMPLE.acquis, EXEMPLE.contourne],
    [EXEMPLE.blocB, EXEMPLE.travail],
    [EXEMPLE.blocC, EXEMPLE.travail],
    [EXEMPLE.diplome]
  ];
  const liste = (lignes, structure) => lignes.map(([titre, detail], i) => `
    <li>
      <strong>${echapperHtml(titre)}</strong>
      ${detail ? `<span>${echapperHtml(detail)}</span>` : ''}
      ${structure && i < lignes.length - 1 ? `<b aria-hidden="true">${echapperHtml(EXEMPLE.suite)}</b>` : ''}
    </li>`).join('');
  return `
    <div class="exemple-mobile">
      <strong>${echapperHtml(EXEMPLE.structure)}</strong>
      <ol class="exemple-structure">${liste(niveaux, true)}</ol>
      <strong>${echapperHtml(EXEMPLE.adaptation)}</strong>
      <ol class="exemple-parcours">${liste(parcours, false)}</ol>
    </div>`;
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
          <text x="24" y="24" font-size="16" font-weight="700" fill="#4E4E60">${echapperHtml(EXEMPLE.structure)}</text>

          <g transform="translate(24, 40)">
            <g class="exemple-niveau" data-niveau="1">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="var(--phase-1-fond)" stroke="var(--phase-1)" stroke-width="2" />
              <text x="97" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="var(--phase-1-texte)">${echapperHtml(EXEMPLE.bloc)}</text>
              <text x="97" y="46" text-anchor="middle" font-size="15" fill="#191929">${echapperHtml(EXEMPLE.exempleBloc)}</text>
            </g>
          </g>
          <text x="235" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--phase-1-texte)">${echapperHtml(EXEMPLE.suite)}</text>

          <g transform="translate(252, 40)">
            <g class="exemple-niveau" data-niveau="2">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="2" />
              <text x="97" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="var(--schema-module)">${echapperHtml(EXEMPLE.module)}</text>
              <text x="97" y="46" text-anchor="middle" font-size="15" fill="#191929">${echapperHtml(EXEMPLE.exempleModule)}</text>
            </g>
          </g>
          <text x="463" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--phase-2-texte)">${echapperHtml(EXEMPLE.suite)}</text>

          <g transform="translate(480, 40)">
            <g class="exemple-niveau" data-niveau="3">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="var(--phase-3-fond)" stroke="var(--phase-3)" stroke-width="2" />
              <text x="97" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="var(--phase-3-texte)">${echapperHtml(EXEMPLE.objectif)}</text>
              <text x="97" y="46" text-anchor="middle" font-size="15" fill="#191929">${echapperHtml(EXEMPLE.exempleObjectif)}</text>
            </g>
          </g>
          <text x="691" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--phase-3-texte)">${echapperHtml(EXEMPLE.suite)}</text>

          <g transform="translate(708, 40)">
            <g class="exemple-niveau" data-niveau="4">
              <rect x="0" y="0" width="228" height="58" rx="12" fill="var(--phase-4-fond)" stroke="var(--phase-4)" stroke-width="2" />
              <text x="114" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="var(--phase-4-texte)">${echapperHtml(EXEMPLE.activite)}</text>
              <text x="114" y="46" text-anchor="middle" font-size="15" fill="#191929">${echapperHtml(EXEMPLE.exempleActivite)}</text>
            </g>
          </g>

          <text x="24" y="138" font-size="16" font-weight="700" fill="#4E4E60">${echapperHtml(EXEMPLE.adaptation)}</text>

          <path d="M56 218 L890 218" fill="none" stroke="var(--phase-5)" stroke-opacity="0.35" stroke-width="6" stroke-dasharray="6 6" />
          <path
            class="exemple-route-contour"
            d="M56 218 C115 218 145 154 270 154 C395 154 420 218 480 218 L890 218"
            fill="none"
            stroke="var(--phase-5)"
            stroke-width="5"
            stroke-linecap="round"
          />

          <circle cx="56" cy="218" r="10" fill="var(--couleur-indigo)" />
          <text x="56" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="#191929">${echapperHtml(EXEMPLE.depart)}</text>

          <g transform="translate(174, 184)">
            <rect class="exemple-bloc-acquis" opacity="0.55" x="0" y="0" width="192" height="68" rx="12" fill="#FFFFFF" stroke="var(--phase-5)" stroke-width="2" stroke-dasharray="5 4" />
            <text x="96" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#4E4E60">${echapperHtml(EXEMPLE.acquis)}</text>
            <text x="96" y="52" text-anchor="middle" font-size="15" fill="#4E4E60">${echapperHtml(EXEMPLE.contourne)}</text>
          </g>

          <g transform="translate(474, 184)">
            <rect x="0" y="0" width="176" height="68" rx="12" fill="var(--phase-1-fond)" stroke="var(--phase-1)" stroke-width="2.2" />
            <text x="88" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#191929">${echapperHtml(EXEMPLE.blocB)}</text>
            <text x="88" y="52" text-anchor="middle" font-size="15" font-weight="600" fill="var(--phase-1-texte)">${echapperHtml(EXEMPLE.travail)}</text>
          </g>

          <g transform="translate(678, 184)">
            <rect x="0" y="0" width="176" height="68" rx="12" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="2.2" />
            <text x="88" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#191929">${echapperHtml(EXEMPLE.blocC)}</text>
            <text x="88" y="52" text-anchor="middle" font-size="15" font-weight="600" fill="var(--schema-module)">${echapperHtml(EXEMPLE.travail)}</text>
          </g>

          <circle cx="894" cy="218" r="11" fill="var(--phase-5-texte)" />
          <polyline points="889 218 893 222 900 214" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <text x="894" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="var(--phase-5-texte)">${echapperHtml(EXEMPLE.diplome)}</text>
        </svg>
        ${exempleMobile()}
        <figcaption class="schema-legende">
          Exemple fictif illustrant le fonctionnement de l'${echapperHtml(NOMS.applicationApprenants)} : un bloc déjà maîtrisé est éteint et contourné après validation humaine.
        </figcaption>
      </figure>
    </div>
  `;
}
