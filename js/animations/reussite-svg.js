/**
 * ============================================================================
 *  GABARIT SVG DE LA MINI-ROUTE DU QUIZ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Construit le balisage SVG de la mini-route du quiz (cinq tronçons colorés,
 *  points de passage numérotés, véhicule GPS, drapeau d'arrivée, confettis aux
 *  couleurs des phases et des neuf rôles) et sa barre de commandes d'animation.
 */

import { rendrePastilles } from '../vues/route-puces.js?v=9.27';
import { PHASES, ROLES } from '../../donnees/processus.js?v=9.27';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=9.27';

/**
 * Construit le fragment HTML/SVG de la mini-route du quiz et retourne les
 * repères géométriques utilisés par `js/animations/reussite.js`.
 *
 * @param {number} nb Nombre de points de passage (= nombre de questions).
 * @param {number|null} phaseNumero Phase courante ou quiz global.
 * @returns {{debutX: number, finX: number, arriveeX: number, html: string}} Géométrie et HTML.
 */
export function construireMiniRouteSvg(nb, phaseNumero = null) {
  const debutX = 48;
  const finX = 524;
  const arriveeX = 560;
  const routeY = 76;
  const largeurTroncon = (finX - debutX) / PHASES.length;

  const phases = PHASES.map(({ numero }) => `var(--phase-${numero})`);
  const tronconsHtml = phases.map((couleur, index) => {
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
        <circle cx="${jalon.x}" cy="${routeY}" r="13" fill="#FFFFFF" stroke="#C7C7DA" stroke-width="2.5" />
        <text x="${jalon.x}" y="${routeY + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#626274">${jalon.index}</text>
      </g>`
    )
    .join('');

  const couleurs = [...phases, ...ROLES.map(role => role.trait)];
  const confettisHtml = Array.from({ length: 27 }, (_, idx) => {
    const couleur = couleurs[idx % couleurs.length];
    const x = 60 + ((idx * 19) % 480);
    const taille = 7 + (idx % 4) * 2;
    return `<rect class="confetti-role" x="${x}" y="-14" width="${taille}" height="${Math.round(taille * 0.65)}" rx="2" fill="${couleur}" stroke="var(--couleur-texte-secondaire)" stroke-opacity="0.2" stroke-width="0.6" opacity="0" />`;
  }).join('');

  const html = `
    <div class="quiz-route-boite">
      <svg class="quiz-route-svg" viewBox="0 0 600 120" role="img">
        <title>Progression sur la mini-route du quiz</title>
        <desc>${jalons.map(jalon => jalon.index).join(', ')}</desc>
        <!-- Route de base -->
        <line x1="${debutX}" y1="${routeY}" x2="${arriveeX}" y2="${routeY}" stroke="#E2E2EE" stroke-width="10" stroke-linecap="round" />
        <g class="route-troncons">${tronconsHtml}</g>

        <!-- Drapeau d'arrivée -->
        <g class="route-arrivee" transform="translate(${arriveeX}, ${routeY})">
          <line x1="0" y1="-26" x2="0" y2="14" stroke="var(--couleur-texte-secondaire)" stroke-width="2.5" stroke-linecap="round" />
          <path d="M0 -26 L22 -19 L0 -12 Z" fill="var(--phase-5)" />
          <circle cx="0" cy="0" r="6" fill="var(--couleur-texte-secondaire)" />
        </g>

        <!-- Points de passage -->
        <g class="route-jalons">${jalonsHtml}</g>

        <!-- Véhicule / marqueur GPS -->
        <g transform="translate(${debutX}, ${routeY - 32})">
          <g class="route-vehicule">
            <rect x="-15" y="-6" width="30" height="16" rx="6" fill="var(--couleur-indigo)" />
            <rect x="-8" y="-12" width="16" height="8" rx="3" fill="var(--couleur-indigo-fonce)" />
            <circle cx="-8" cy="11" r="4" fill="var(--couleur-texte-secondaire)" />
            <circle cx="8" cy="11" r="4" fill="var(--couleur-texte-secondaire)" />
            <circle cx="9" cy="1" r="2.2" fill="#FFFFFF" />
          </g>
        </g>

        <!-- Confettis aux couleurs des phases et des rôles -->
        <g class="route-confettis" aria-hidden="true">${confettisHtml}</g>
      </svg>
      <div class="quiz-numeros" aria-hidden="true">
        ${jalons.map(jalon => `<span>${jalon.index}</span>`).join('')}
      </div>
      ${rendrePastilles(PHASES, phaseNumero)}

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
