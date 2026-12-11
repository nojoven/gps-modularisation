/**
 * ============================================================================
 *  VUE ACCUEIL — SECTION 3 : POURQUOI INNOPIA, FRISE ET CE QU'IL N'EST PAS
 * ============================================================================
 *  Construit la section `#pourquoi-innopia` depuis `donnees/innopia.js` :
 *  - `CONSTAT`, citations `RAISON_D_ETRE` et `AMBITION` ;
 *  - frise `HISTORIQUE` (2022–2029) et encart `LECON_INNOPIA_1` ;
 *  - rangée compacte de quatre pictogrammes `CE_QUE_CE_N_EST_PAS`.
 */

import {
  RAISON_D_ETRE,
  AMBITION,
  CONSTAT,
  CE_QUE_CE_N_EST_PAS,
  HISTORIQUE,
  LECON_INNOPIA_1
} from '../../donnees/innopia.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.4';

/** Pictogrammes distincts associés dans l'ordre aux 4 cartes `CE_QUE_CE_N_EST_PAS`. */
const PICTOS_MYTHES = Object.freeze([
  'mythe-label',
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
 * Construit la section 3 : « Pourquoi INNOPIA », la frise `HISTORIQUE`,
 * `LECON_INNOPIA_1` et la rangée compacte de quatre pictogrammes
 * « Ce qu'INNOPIA n'est pas ».
 *
 * @returns {string} Fragment HTML de la section 3.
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

  const mythesHtml = CE_QUE_CE_N_EST_PAS.map((phrase, index) => {
    const separateur = phrase.indexOf(':');
    const entete =
      separateur !== -1 ? phrase.slice(0, separateur).trim() : phrase;
    const suite = separateur !== -1 ? phrase.slice(separateur + 1).trim() : '';
    const picto = PICTOS_MYTHES[index] ?? 'mythe-label';

    return `
      <li class="mythe-compact-item">
        <span class="carte-mythe-icone carte-mythe-icone-${index + 1}" aria-hidden="true">
          ${pictogrammeSvg(picto, { taille: 20 })}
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
        <div class="pourquoi-haut-grille">
          <div>
            <p class="section-surtitre">Origine et cap</p>
            <h2 id="titre-pourquoi-innopia">Pourquoi INNOPIA</h2>
            <p class="chapeau pourquoi-constat">${echapperHtml(CONSTAT)}</p>
          </div>

          <div class="citations-colonne">
            <blockquote class="citation-carte">
              <span class="citation-etiquette">Raison d'être</span>
              <p class="citation-texte">« ${echapperHtml(RAISON_D_ETRE)} »</p>
            </blockquote>
            <blockquote class="citation-carte citation-carte-ambition">
              <span class="citation-etiquette">Ambition</span>
              <p class="citation-texte">« ${echapperHtml(AMBITION)} »</p>
            </blockquote>
          </div>
        </div>

        <div class="frise-enveloppe">
          <h3 class="frise-titre">De 2022 à 2029 : les repères du projet</h3>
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

        <!-- Rangée compacte « Ce qu'INNOPIA n'est pas » intégrée sous la frise -->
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
