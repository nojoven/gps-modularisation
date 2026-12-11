/**
 * ============================================================================
 *  ANIMATIONS DE L'ACCUEIL (VUES ÉCLATÉES, FRISE ET ONGLETS) — INNOPIA
 * ============================================================================
 *  Orchestres les animations uniques de `index.html` (recettes définies dans
 *  `accueil-recettes.js`) :
 *  - au défilement pour les sections classiques (`[data-anim-section]`) et
 *    l'onglet initialement ouvert ;
 *  - à la première ouverture pour les autres onglets (`[data-anim-onglet]`).
 *
 *  Obéit à `prefers-reduced-motion` et à l'interrupteur global de l'en-tête.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { obtenirRecetteAnimation } from './accueil-recettes.js?v=8.4';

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
 * Initialise les animations uniques de l'accueil :
 * - au défilement pour les sections classiques (`[data-anim-section]`) et
 *   pour le premier onglet visible ;
 * - à la première ouverture pour les autres onglets (`[data-anim-onglet]`),
 *   une seule fois chacun.
 *
 * @param {ParentNode} [racine=document] Racine DOM contenant les sections.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage global.
 */
export function initialiserAnimationsAccueil(racine = document) {
  const sections = Array.from(racine.querySelectorAll('[data-anim-section]'));
  const panneauxOnglets = Array.from(racine.querySelectorAll('[data-anim-onglet]'));
  const controleurs = [];
  const ongletsDejaJoues = new Set();
  const timelinesOnglets = new Map();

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

  // Onglet visible par défaut (les briques) : s'anime une seule fois au défilement
  const ongletInitial = panneauxOnglets.find((p) => !p.hidden) ?? null;
  if (ongletInitial) {
    const typeInitial = ongletInitial.dataset.animOnglet;
    const recetteInit = obtenirRecetteAnimation(typeInitial, ongletInitial, true);
    let tlInit = null;

    controleurs.push({
      appliquerStatique() {
        if (tlInit) {
          tlInit.kill();
          tlInit = null;
        }
        recetteInit.statique();
        ongletsDejaJoues.add(typeInitial);
      },
      lancer() {
        if (tlInit) {
          tlInit.kill();
          tlInit = null;
        }
        tlInit = recetteInit.construire();
        ongletsDejaJoues.add(typeInitial);
      }
    });
  }

  // Onglets initialement masqués : joués une seule fois à leur première ouverture
  const appliquerStatiqueOnglets = () => {
    for (const tl of timelinesOnglets.values()) {
      tl.kill();
    }
    timelinesOnglets.clear();
    for (const panneau of panneauxOnglets) {
      const recette = obtenirRecetteAnimation(panneau.dataset.animOnglet, panneau, false);
      recette.statique();
    }
  };

  const surOuvertureOnglet = (evenement) => {
    const type = evenement.detail?.type;
    const panneau = evenement.detail?.panneau;
    if (!type || !panneau) {
      return;
    }

    const recette = obtenirRecetteAnimation(type, panneau, false);
    if (estAnimationReduite() || ongletsDejaJoues.has(type)) {
      recette.statique();
      ongletsDejaJoues.add(type);
      return;
    }

    ongletsDejaJoues.add(type);
    const precedente = timelinesOnglets.get(type);
    if (precedente) {
      precedente.kill();
    }
    timelinesOnglets.set(type, recette.construire());
  };
  window.addEventListener('gps:onglet-concept-ouvert', surOuvertureOnglet);

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', () => {
    controleurs.forEach((c) => c.appliquerStatique());
    appliquerStatiqueOnglets();
  });

  const surChangement = (evenement) => {
    if (evenement.detail?.reduites) {
      controleurs.forEach((c) => c.appliquerStatique());
      appliquerStatiqueOnglets();
    } else {
      controleurs.forEach((c) => c.lancer());
    }
  };
  window.addEventListener('gps:animations-changees', surChangement);

  if (estAnimationReduite()) {
    controleurs.forEach((c) => c.appliquerStatique());
    appliquerStatiqueOnglets();
  } else {
    controleurs.forEach((c) => c.lancer());
  }

  return {
    detruire() {
      controleurs.forEach((c) => c.appliquerStatique());
      appliquerStatiqueOnglets();
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangement);
      window.removeEventListener('gps:onglet-concept-ouvert', surOuvertureOnglet);
    }
  };
}
