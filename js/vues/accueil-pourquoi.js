/** Accueil, repères du projet entre les centres et « Pourquoi INNOPIA ». */

import {
  TITRE_LECON_INNOPIA_1,
  HISTORIQUE,
  LECON_INNOPIA_1
} from '../../donnees/innopia.js?v=9.37';
import { pictogrammeSvg } from './pictogrammes.js?v=9.37';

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
 * Construit les cinq repères et leur encadré en conservant l’ancre historique.
 * @returns {string} Section de la frise du projet.
 */
export function rendreSectionReperes() {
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

        <div role="note" class="lecon-encart" aria-label="Enseignement d'INNOP'IA 1">
          <span class="lecon-icone" aria-hidden="true">
            ${pictogrammeSvg('humain', { taille: 22 })}
          </span>
          <div>
            <p class="lecon-titre">${echapperHtml(TITRE_LECON_INNOPIA_1)}</p>
            <p class="lecon-texte">${echapperHtml(LECON_INNOPIA_1)}</p>
          </div>
        </div>
      </div>
    </section>
  `;
}
