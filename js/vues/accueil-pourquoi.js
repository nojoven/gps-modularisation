/**
 * ============================================================================
 *  VUE ACCUEIL — SECTION 4 : REPÈRES DU PROJET (2022–2029) & CE QU'IL N'EST PAS
 * ============================================================================
 *  Construit la section `#pourquoi-innopia` depuis `donnees/innopia.js` :
 *  - frise `HISTORIQUE` (2022–2029) et encart `LECON_INNOPIA_1` ;
 *  - rangée de trois cartes « Ce qu'INNOPIA n'est pas » (la première entrée
 *    « Ce n'est pas un label… » est conservée dans `donnees/innopia.js` mais
 *    filtrée à l'affichage).
 */

import {
  CE_QUE_CE_N_EST_PAS,
  HISTORIQUE,
  LECON_INNOPIA_1
} from '../../donnees/innopia.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.20';

/** Pictogrammes distincts associés dans l'ordre aux 3 cartes affichées. */
const PICTOS_MYTHES = Object.freeze([
  'mythe-hybride',
  'mythe-duree',
  'mythe-organisation'
]);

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
 * Construit la section « De 2022 à 2029 : les repères du projet » (`#pourquoi-innopia`),
 * comprenant la frise `HISTORIQUE`, `LECON_INNOPIA_1` et les trois cartes
 * « Ce qu'INNOPIA n'est pas ».
 *
 * @returns {string} Fragment HTML de la section repères du projet.
 */
export function rendreSectionPourquoi() {
  const etapesFriseHtml = HISTORIQUE.map(
    (jalon, index) => `
      <li class="frise-jalon" data-frise-jalon="${index}">
        <span class="frise-point" aria-hidden="true"></span>
        <div class="frise-carte">
          <p class="frise-periode">${echapperHtml(jalon.periode)}</p>
          <p class="frise-etape">${echapperHtml(jalon.etape)}</p>
        </div>
      </li>`
  ).join('');

  // La mention « Ce n'est pas un label… » reste conservée dans donnees/innopia.js
  const mythesAffiches = CE_QUE_CE_N_EST_PAS.filter(
    (phrase) => !phrase.startsWith("Ce n'est pas un label")
  );

  const mythesHtml = mythesAffiches.map((phrase, index) => {
    const separateur = phrase.indexOf(':');
    const entete =
      separateur !== -1 ? phrase.slice(0, separateur).trim() : phrase;
    const suite = separateur !== -1 ? phrase.slice(separateur + 1).trim() : '';
    const picto = PICTOS_MYTHES[index] ?? 'mythe-hybride';

    return `
      <li class="mythe-compact-item">
        <span class="carte-mythe-icone carte-mythe-icone-${index + 1}" aria-hidden="true">
          ${pictogrammeSvg(picto, { taille: 24 })}
        </span>
        <h4 class="mythe-compact-titre">${echapperHtml(entete)}</h4>
        ${suite ? `<p class="mythe-compact-texte">${echapperHtml(suite)}</p>` : ''}
      </li>`;
  }).join('');

  return `
    <section
      id="pourquoi-innopia"
      class="section-bande section-fond-page"
      aria-labelledby="titre-pourquoi-innopia"
      data-anim-section="frise-historique"
    >
      <div class="conteneur">
        <div class="frise-enveloppe">
          <h2 id="titre-pourquoi-innopia" class="frise-titre">De 2022 à 2029 : les repères du projet</h2>
          <div class="frise-rail-svg-wrap" aria-hidden="true">
            <svg viewBox="0 0 1000 16" preserveAspectRatio="none" class="frise-rail-svg">
              <line x1="20" y1="8" x2="980" y2="8" stroke="var(--couleur-bordure-forte)" stroke-width="4" stroke-linecap="round" />
              <line class="frise-rail-trace" x1="20" y1="8" x2="980" y2="8" stroke="var(--couleur-indigo)" stroke-width="4" stroke-linecap="round" />
            </svg>
          </div>
          <ol class="frise-liste" aria-label="Historique de la démarche INNOPIA de 2022 à 2029">
            ${etapesFriseHtml}
          </ol>
        </div>

        <aside class="lecon-encart" aria-label="Enseignement d'INNOP'IA 1">
          <span class="lecon-icone" aria-hidden="true">
            ${pictogrammeSvg('humain', { taille: 22 })}
          </span>
          <div>
            <p class="lecon-titre">Ce qu'INNOP'IA 1 a appris</p>
            <p class="lecon-texte">${echapperHtml(LECON_INNOPIA_1)}</p>
          </div>
        </aside>

        <div id="ce-que-ce-nest-pas" class="mythes-rangee-bloc">
          <h3 class="mythes-rangee-titre">Ce qu'INNOPIA n'est pas</h3>
          <ul class="mythes-rangee-compacte">
            ${mythesHtml}
          </ul>
        </div>
      </div>
    </section>
  `;
}
