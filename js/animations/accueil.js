/**
 * ============================================================================
 *  ANIMATIONS DE L'ACCUEIL ET DE LA PAGE MODULARISATION — INNOPIA
 * ============================================================================
 *  Orchestre les animations uniques au défilement (`[data-anim-section]`,
 *  recettes définies dans `accueil-recettes.js`), sans aucune boucle.
 *  Obéit à `prefers-reduced-motion` et à l'interrupteur global de l'en-tête.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { obtenirRecetteAnimation } from './accueil-recettes.js?v=9.16';

/**
 * Indique si les animations sont réduites (interrupteur global ou système).
 *
 * @returns {boolean} `true` en mode animations réduites.
 */
function estAnimationReduite() {
  return (
    document.documentElement.classList.contains('animations-reduites') ||
    Boolean(
      window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  );
}

/**
 * Initialise les animations uniques au défilement des sections `[data-anim-section]`.
 *
 * @param {ParentNode} [racine=document] Racine DOM contenant les sections.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage global.
 */
export function initialiserAnimationsAccueil(racine = document) {
  const sections = Array.from(racine.querySelectorAll('[data-anim-section]'));
  const controleurs = [];

  for (const section of sections) {
    const type = section.dataset.animSection;
    const recette = obtenirRecetteAnimation(type, section, true);
    let timeline = null;

    const appliquerStatique = () => {
      if (timeline) {
        timeline.kill();
        timeline = null;
      }
      recette.statique();
    };

    const lancer = () => {
      if (timeline) {
        timeline.kill();
        timeline = null;
      }
      timeline = recette.construire();
    };

    controleurs.push({ appliquerStatique, lancer });
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', () => {
    controleurs.forEach((c) => c.appliquerStatique());
  });

  const surChangement = (evenement) => {
    if (evenement.detail?.reduites) {
      controleurs.forEach((c) => c.appliquerStatique());
    } else {
      controleurs.forEach((c) => c.lancer());
    }
  };
  window.addEventListener('gps:animations-changees', surChangement);

  if (estAnimationReduite()) {
    controleurs.forEach((c) => c.appliquerStatique());
  } else {
    controleurs.forEach((c) => c.lancer());
  }

  return {
    detruire() {
      controleurs.forEach((c) => c.appliquerStatique());
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangement);
    }
  };
}
