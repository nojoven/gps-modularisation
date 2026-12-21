/**
 * ============================================================================
 *  VUE DU POSTE DE CONTRÔLE EN LOSANGE — GPS INNOPIA
 * ============================================================================
 *  Composant des postes avec revue de validation (étapes 5, 8, 11, 15, 20) : le losange s'ouvre sur les trois réponses officielles de la revue
 *  de validation (`validé`, `validé avec réserves`, `refusé`). Le choix
 *  « refusé » illustre la reprise avant un nouveau passage par le même poste.
 */

import { phaseDeLEtape, urlDeLaPhase } from '../logique/navigation.js?v=9.37';
import { statutsPosteDeControle } from '../logique/logigramme.js?v=9.37';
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
 * Monte un composant interactif « Poste de contrôle en losange » pour une
 * étape donnée.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 * @param {number} numeroEtape Numéro du poste de contrôle (5, 8, 11, 15 ou 20).
 * @returns {Array<object>} Statuts montés.
 */
export function monterPosteDeControle(conteneur, numeroEtape) {
  const statuts = statutsPosteDeControle(numeroEtape);
  if (!conteneur) {
    return statuts;
  }

  const etapeRetour = statuts.find((s) => s.declencheDemiTour)?.etapeRetour ?? null;
  const phaseRetour = etapeRetour === null ? null : phaseDeLEtape(etapeRetour);
  const lienRetour = phaseRetour ? urlDeLaPhase(phaseRetour.id, etapeRetour) : null;
  const boutonsHtml = statuts
    .map(
      (s) => `
      <button
        type="button"
        class="controle-choix controle-choix-${s.cle}"
        data-statut-controle="${s.cle}"
        aria-pressed="false"
      >
        <span class="controle-choix-statut">${echapperHtml(s.statut)}</span>
        ${s.precision ? `<span class="controle-choix-precision">${echapperHtml(s.precision)}</span>` : ''}
      </button>`
    )
    .join('');

  conteneur.innerHTML = `
    <div class="controle-panneau" data-poste-controle="${numeroEtape}">
      <div class="controle-entete">
        <span class="controle-losange-grand" aria-hidden="true">
          ${pictogrammeSvg('controle', { taille: 22 })}
        </span>
        <div>
          <p class="controle-surtitre">Poste de contrôle · Étape ${numeroEtape}</p>
          <p class="controle-intro">
            Le silence ne vaut pas validation : choisissez une réponse pour voir son effet sur l'itinéraire.
          </p>
        </div>
      </div>

      <div class="controle-choix-grille" role="group" aria-label="Les trois réponses possibles au poste de contrôle ${numeroEtape}">
        ${boutonsHtml}
      </div>

      <div class="controle-retour" data-controle-retour aria-live="polite" hidden></div>

      <div class="controle-demi-tour" data-controle-demi-tour hidden>
        <svg viewBox="16 -18 416 124" class="controle-demi-tour-svg" role="img" aria-label="Reprise, puis nouveau passage par le poste de contrôle ${numeroEtape}">
          <rect x="24" y="48" width="136" height="44" rx="10" fill="var(--fond-phase)" stroke="var(--trace-phase)" stroke-width="2" />
          <text x="92" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#191929">Reprise</text>

          <line x1="162" y1="70" x2="346" y2="70" stroke="var(--trace-phase)" stroke-width="3" />

          <polygon points="392,42 424,70 392,98 360,70" fill="var(--couleur-orange-fond)" stroke="var(--couleur-orange-texte)" stroke-width="2.5" />
          <text x="392" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="var(--couleur-orange-texte)">${numeroEtape}</text>

          <!-- Flèche de demi-tour entre la reprise et le losange -->
          <path
            class="controle-arc-retour"
            d="M372 48 C320 22 196 22 122 46"
            fill="none"
            stroke="var(--couleur-orange-texte)"
            stroke-width="3"
            stroke-linecap="round"
            stroke-dasharray="6 5"
          />
          <polyline points="131 38 120 47 134 50" fill="none" stroke="var(--couleur-orange-texte)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <text x="252" y="11" text-anchor="middle" font-size="12" font-weight="700" fill="var(--couleur-orange-texte)">Recalcul : reprise</text>
        </svg>
        ${lienRetour ? `
          <p class="controle-demi-tour-texte">
            <a href="${echapperHtml(lienRetour)}">Ouvrir l'étape ${etapeRetour} pour la reprise</a>
          </p>` : ''}
      </div>
    </div>
  `;

  const boutons = conteneur.querySelectorAll('[data-statut-controle]');
  const zoneRetour = conteneur.querySelector('[data-controle-retour]');
  const zoneDemiTour = conteneur.querySelector('[data-controle-demi-tour]');

  boutons.forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const cle = bouton.dataset.statutControle;
      const cible = statuts.find((s) => s.cle === cle);
      if (!cible) {
        return;
      }

      boutons.forEach((b) => {
        const actif = b === bouton;
        b.setAttribute('aria-pressed', String(actif));
        b.classList.toggle('est-actif', actif);
      });

      if (zoneRetour) {
        zoneRetour.hidden = false;
        zoneRetour.className = `controle-retour controle-retour-${cible.cle}`;
        zoneRetour.textContent = cible.consequence;
      }

      if (zoneDemiTour) {
        zoneDemiTour.hidden = !cible.declencheDemiTour;
        if (cible.declencheDemiTour) {
          zoneDemiTour.classList.remove('est-anime');
          void zoneDemiTour.offsetWidth;
          zoneDemiTour.classList.add('est-anime');
        }
      }
    });
  });

  return statuts;
}
