/** Connecteur de relais entre deux étapes, dans une phase ou entre deux phases. */
import { echapperHtml } from './accueil-roles-rendu.js?v=9.20';
import { rendreBadgesPorteurs } from './etape-pieces.js?v=9.20';

/**
 * Entre phases, conserver le relais même si le porteur reste le même.
 * @param {object|null} transition Passage issu de construireRangeeLogigramme.
 * @returns {string} Connecteur de relais ou chaîne vide sans passage à montrer.
 */
export function rendreRelaisEntreEtapes(transition) {
  if (!transition || (!transition.changementDeRole && !transition.url)) return '';
  const { de, vers, rolesSources, rolesCibles, livrableTransmis, phaseCible, url } = transition;
  const lien = url
    ? `<a class="relais-lien-phase" href="${echapperHtml(url)}">Étape ${vers} · ${echapperHtml(phaseCible)} →</a>`
    : '';

  return `
    <div class="relais-bloc${url ? ' relais-final' : ''}" data-relais-transition="${de}-${vers}">
      <div class="relais-extremite">
        ${url ? `<strong>Étape ${de} · Transmission</strong>` : ''}
        ${rendreBadgesPorteurs(rolesSources)}
      </div>

      <div class="relais-piste">
        <div class="relais-ligne" aria-hidden="true"></div>
        <div class="relais-livrable-mobile" data-relais-livrable>
          <span class="relais-livrable-etiquette">Relais du livrable</span>
          <span class="relais-livrable-nom">${echapperHtml(livrableTransmis)}</span>
        </div>
        <span class="relais-fleche-bout" aria-hidden="true">→</span>
      </div>

      <div class="relais-extremite">
        ${lien}
        ${rendreBadgesPorteurs(rolesCibles)}
      </div>
    </div>
  `;
}
