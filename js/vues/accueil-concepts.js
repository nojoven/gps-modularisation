/**
 * ============================================================================
 *  VUE ACCUEIL — SECTION 4 : COMPRENDRE LA MODULARISATION (3 ONGLETS)
 * ============================================================================
 *  Réunit en une seule section à trois onglets accessibles (`role="tablist"`,
 *  navigation clavier flèches / Début / Fin, titres toujours visibles) les
 *  trois panneaux dédiés :
 *  1. `accueil-briques.js` : les briques modulaires ;
 *  2. `accueil-rotation.js` : la rotation (appelée « Stage » dans le tableau) ;
 *  3. `accueil-exemple.js` : l'exemple concret fictif sans chiffres.
 *
 *  Chaque animation se joue une seule fois à l'ouverture de son onglet (via
 *  l'événement `gps:onglet-concept-ouvert`).
 */

import { NOMS } from '../../donnees/innopia.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.4';
import { rendrePanneauBriques } from './accueil-briques.js?v=8.4';
import { rendrePanneauRotation } from './accueil-rotation.js?v=8.4';
import { rendrePanneauExemple } from './accueil-exemple.js?v=8.4';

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
 * Monte la section 4 « Comprendre la modularisation » avec trois onglets
 * accessibles (`role="tablist"`, navigation clavier flèches / Début / Fin).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 */
export function monterSectionsConcepts(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <section
      id="comprendre-modularisation"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-comprendre-modularisation"
    >
      <div class="conteneur">
        <p class="section-surtitre">Ce que l'on construit</p>
        <h2 id="titre-comprendre-modularisation">Comprendre la modularisation</h2>
        <p class="chapeau section-chapeau">
          Trois vues pour saisir le fonctionnement concret : comment une formation
          se découpe en briques, comment elle se répartit en rotations (« Stages »)
          et ce qui se passe une fois importée dans l'${echapperHtml(NOMS.applicationApprenants)}.
        </p>

        <div class="onglets-concepts">
          <div
            class="onglets-liste"
            role="tablist"
            aria-label="Trois clés pour comprendre la modularisation"
          >
            <button
              type="button"
              id="onglet-briques"
              class="onglet-bouton est-actif"
              role="tab"
              aria-selected="true"
              aria-controls="panneau-briques"
              tabindex="0"
            >
              <span class="onglet-picto" aria-hidden="true">${pictogrammeSvg('phase-2', { taille: 18 })}</span>
              <span>1. Les briques modulaires</span>
            </button>

            <button
              type="button"
              id="onglet-rotation"
              class="onglet-bouton"
              role="tab"
              aria-selected="false"
              aria-controls="panneau-rotation"
              tabindex="-1"
            >
              <span class="onglet-picto" aria-hidden="true">${pictogrammeSvg('phase-1', { taille: 18 })}</span>
              <span>2. La rotation (Stage)</span>
            </button>

            <button
              type="button"
              id="onglet-exemple"
              class="onglet-bouton"
              role="tab"
              aria-selected="false"
              aria-controls="panneau-exemple"
              tabindex="-1"
            >
              <span class="onglet-picto" aria-hidden="true">${pictogrammeSvg('phase-5', { taille: 18 })}</span>
              <span>3. L'exemple concret</span>
            </button>
          </div>

          <div class="onglets-panneaux">
            ${rendrePanneauBriques()}
            ${rendrePanneauRotation()}
            ${rendrePanneauExemple()}
          </div>
        </div>
      </div>
    </section>
  `;

  const onglets = Array.from(conteneur.querySelectorAll('[role="tab"]'));
  const panneaux = Array.from(conteneur.querySelectorAll('[role="tabpanel"]'));

  /**
   * Active l'onglet d'indice donné, met à jour ARIA / `hidden` et notifie le
   * moteur d'animations pour jouer l'animation de l'onglet (une seule fois).
   *
   * @param {number} indice Indice de l'onglet cible (0 à 2).
   * @param {boolean} [deplacerFocus=false] Donne le focus clavier à l'onglet.
   */
  function activerOnglet(indice, deplacerFocus = false) {
    const cible = onglets[indice];
    if (!cible) {
      return;
    }

    const idPanneau = cible.getAttribute('aria-controls');
    let panneauActif = null;

    onglets.forEach((onglet, i) => {
      const actif = i === indice;
      onglet.setAttribute('aria-selected', String(actif));
      onglet.setAttribute('tabindex', actif ? '0' : '-1');
      onglet.classList.toggle('est-actif', actif);
    });

    panneaux.forEach((panneau) => {
      const actif = panneau.id === idPanneau;
      panneau.hidden = !actif;
      if (actif) {
        panneauActif = panneau;
      }
    });

    if (deplacerFocus) {
      cible.focus();
    }

    if (panneauActif) {
      window.dispatchEvent(
        new CustomEvent('gps:onglet-concept-ouvert', {
          detail: {
            type: panneauActif.dataset.animOnglet,
            panneau: panneauActif
          }
        })
      );
    }
  }

  onglets.forEach((onglet, indice) => {
    onglet.addEventListener('click', () => activerOnglet(indice, false));
    onglet.addEventListener('keydown', (evenement) => {
      let prochain = null;
      if (evenement.key === 'ArrowRight' || evenement.key === 'ArrowDown') {
        prochain = (indice + 1) % onglets.length;
      } else if (evenement.key === 'ArrowLeft' || evenement.key === 'ArrowUp') {
        prochain = (indice - 1 + onglets.length) % onglets.length;
      } else if (evenement.key === 'Home') {
        prochain = 0;
      } else if (evenement.key === 'End') {
        prochain = onglets.length - 1;
      }

      if (prochain !== null) {
        evenement.preventDefault();
        activerOnglet(prochain, true);
      }
    });
  });
}
