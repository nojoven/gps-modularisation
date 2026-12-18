/**
 * ============================================================================
 *  ANIMATIONS DE LA PAGE « VUE D'ENSEMBLE » — GPS INNOPIA
 * ============================================================================
 *  Anime les cinq rangées du logigramme complet une seule fois au défilement
 *  en réutilisant `phase-schemas.js`, dans le respect de `prefers-reduced-motion`
 *  et de l'interrupteur global de l'en-tête.
 */

import { gsap } from '../../vendor/gsap/index.js';
import {
  appliquerStatiqueSchemas,
  animerSchemasPhase
} from './phase-schemas.js?v=9.19';

/**
 * Indique si les animations sont réduites (système ou interrupteur d'en-tête).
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
 * Initialise l'animation unique au défilement du logigramme complet sur
 * `vue-ensemble.html`.
 *
 * @param {HTMLElement|null} racine Conteneur racine de la page.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage.
 */
export function initialiserAnimationsVueEnsemble(racine) {
  if (!racine) {
    return { detruire() {} };
  }

  let contexte = null;

  const appliquerStatique = () => {
    if (contexte) {
      contexte.revert();
      contexte = null;
    }
    appliquerStatiqueSchemas(racine);
  };

  const lancerAnimations = () => {
    if (contexte) {
      contexte.revert();
      contexte = null;
    }
    contexte = gsap.context(() => {
      animerSchemasPhase(racine);
    }, racine);
  };

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', () => {
    appliquerStatique();
  });

  const surChangement = (evenement) => {
    if (evenement.detail?.reduites) {
      appliquerStatique();
    } else {
      lancerAnimations();
    }
  };
  window.addEventListener('gps:animations-changees', surChangement);

  if (estAnimationReduite()) {
    appliquerStatique();
  } else {
    lancerAnimations();
  }

  return {
    detruire() {
      appliquerStatique();
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangement);
    }
  };
}
