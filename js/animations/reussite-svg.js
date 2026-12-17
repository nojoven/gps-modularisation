/**
 * ============================================================================
 *  GABARIT SVG DE LA MINI-ROUTE DU QUIZ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Construit le balisage SVG de la mini-route du quiz (cinq tronçons colorés,
 *  points de passage numérotés, véhicule GPS, drapeau d'arrivée, confettis aux
 *  couleurs des neuf rôles) et sa barre de commandes d'animation.
 */

import { ROLES } from '../../donnees/processus.js';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=9.12';

/** Les cinq couleurs de phase utilisées pour illuminer la route à l'arrivée. */
const COULEURS_PHASES = [
  'var(--phase-1, #4F46E5)',
  'var(--phase-2, #0D9488)',
  'var(--phase-3, #0284C7)',
  'var(--phase-4, #9333EA)',
  'var(--phase-5, #16A34A)'
];

/**
 * Construit le fragment HTML/SVG de la mini-route du quiz et retourne les
 * repères géométriques utilisés par `js/animations/reussite.js`.
 *
 * @param {number} nb Nombre de points de passage (= nombre de questions).
 * @returns {{debutX: number, finX: number, arriveeX: number, html: string}} Géométrie et HTML.
 */
export function construireMiniRouteSvg(nb) {
  const debutX = 48;
  const finX = 524;
  const arriveeX = 560;
  const routeY = 76;
  const largeurTroncon = (finX - debutX) / 5;

  const tronconsHtml = COULEURS_PHASES.map((couleur, index) => {
    const x1 = debutX + index * largeurTroncon;
    const x2 = x1 + largeurTroncon;
    return `<line class="route-troncon" data-phase="${index + 1}" x1="${x1}" y1="${routeY}" x2="${x2}" y2="${routeY}" stroke="${couleur}" stroke-width="8" stroke-linecap="round" opacity="0.22" />`;
  }).join('');

  const jalons = [];
  for (let i = 1; i <= nb; i += 1) {
    const x = debutX + ((finX - debutX) * i) / nb;
    jalons.push({ index: i, x });
  }
  const jalonsHtml = jalons
    .map(
      (jalon) => `
      <g class="route-jalon" data-jalon="${jalon.index}">
        <circle cx="${jalon.x}" cy="${routeY}" r="9" fill="#FFFFFF" stroke="#C7C7DA" stroke-width="2.5" />
        <text x="${jalon.x}" y="${routeY + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#626274">${jalon.index}</text>
      </g>`
    )
    .join('');

  const confettisHtml = Array.from({ length: 27 }, (_, idx) => {
    const role = ROLES[idx % ROLES.length];
    const x = 60 + ((idx * 19) % 480);
    const taille = 7 + (idx % 4) * 2;
    return `<rect class="confetti-role" x="${x}" y="-14" width="${taille}" height="${Math.round(taille * 0.65)}" rx="2" fill="${role.couleur}" stroke="#191929" stroke-opacity="0.2" stroke-width="0.6" opacity="0" />`;
  }).join('');

  const html = `
    <div class="quiz-route-boite">
      <svg class="quiz-route-svg" viewBox="0 0 600 120" role="img" aria-label="Progression sur la mini-route du quiz">
        <!-- Route de base -->
        <line x1="${debutX}" y1="${routeY}" x2="${arriveeX}" y2="${routeY}" stroke="#E2E2EE" stroke-width="10" stroke-linecap="round" />
        <g class="route-troncons">${tronconsHtml}</g>

        <!-- Drapeau d'arrivée -->
        <g class="route-arrivee" transform="translate(${arriveeX}, ${routeY})">
          <line x1="0" y1="-26" x2="0" y2="14" stroke="#191929" stroke-width="2.5" stroke-linecap="round" />
          <path d="M0 -26 L22 -19 L0 -12 Z" fill="var(--phase-5, #16A34A)" />
          <circle cx="0" cy="0" r="6" fill="#191929" />
        </g>

        <!-- Points de passage -->
        <g class="route-jalons">${jalonsHtml}</g>

        <!-- Véhicule / marqueur GPS -->
        <g class="route-vehicule" transform="translate(${debutX}, ${routeY - 26})">
          <rect x="-15" y="-6" width="30" height="16" rx="6" fill="#4F46E5" />
          <rect x="-8" y="-12" width="16" height="8" rx="3" fill="#3730A3" />
          <circle cx="-8" cy="11" r="4" fill="#191929" />
          <circle cx="8" cy="11" r="4" fill="#191929" />
          <circle cx="9" cy="1" r="2.2" fill="#FFFFFF" />
        </g>

        <!-- Confettis aux couleurs des rôles -->
        <g class="route-confettis" aria-hidden="true">${confettisHtml}</g>
      </svg>

      <div class="controles-animation quiz-route-controles" role="group" aria-label="Commandes de l'animation de réussite" hidden>
        <button
          type="button"
          class="bouton-icone bouton-icone-discret"
          data-action="pause-animation"
          aria-label="Mettre en pause l'animation"
          title="Mettre en pause l'animation"
          data-infobulle="Mettre en pause"
        >
          ${pictogrammeSvg('pause', { taille: 15 })}
        </button>
        <button
          type="button"
          class="bouton-icone bouton-icone-discret"
          data-action="rejouer-animation"
          aria-label="Rejouer l'animation"
          title="Rejouer l'animation"
          data-infobulle="Rejouer"
        >
          ${pictogrammeSvg('rejouer', { taille: 15 })}
        </button>
        <button
          type="button"
          class="bouton-icone bouton-icone-discret"
          data-action="passer-animation"
          aria-label="Passer l'animation"
          title="Passer l'animation"
          data-infobulle="Passer"
        >
          ${pictogrammeSvg('passer', { taille: 15 })}
        </button>
      </div>
    </div>
  `;

  return { debutX, finX, arriveeX, html };
}
