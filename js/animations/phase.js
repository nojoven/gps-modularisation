/**
 * ============================================================================
 *  ANIMATIONS DES PAGES DE PHASE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Toutes les animations de cette page se jouent UNE SEULE FOIS au chargement
 *  ou au défilement, sans aucune boucle, et obéissent à `prefers-reduced-motion`
 *  ainsi qu'à l'interrupteur de l'en-tête (`gps:animations-changees`) :
 *  1. Entrée route (< 5 s, déléguée à `phase-entree.js`) ;
 *  2. Logigramme officiel en vue éclatée épinglée (`ScrollTrigger pin` > 1024 px) ;
 *  3. Vue éclatée de chaque étape (6 pièces) + glissement du livrable en relais ;
 *  4. Remplissage de la fiche de cadrage rubrique par rubrique ;
 *  5. Vues éclatées propres aux phases 2 à 5 (déléguées à `phase-schemas.js`).
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import {
  appliquerStatiqueRouteEntree,
  animerRouteEntree
} from './phase-entree.js?v=9.24';
import {
  appliquerStatiqueSchemas,
  animerSchemasPhase
} from './phase-schemas.js?v=9.24';

gsap.registerPlugin(ScrollTrigger);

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
 * Initialise toutes les animations uniques d'une page de phase.
 *
 * @param {HTMLElement} racine Élément racine de la page de phase.
 * @param {{phaseActiveNumero: number}} options Phase courante (1 à 5).
 * @returns {{detruire: () => void}} Contrôleur de nettoyage.
 */
export function initialiserAnimationsPhase(racine, { phaseActiveNumero = 1 } = {}) {
  if (!racine) {
    return { detruire() {} };
  }

  let contexte = null;
  let mmResponsive = null;

  /** Affiche immédiatement tous les éléments dans leur état final statique. */
  function appliquerStatique() {
    if (mmResponsive) {
      mmResponsive.revert();
      mmResponsive = null;
    }
    if (contexte) {
      contexte.revert();
      contexte = null;
    }

    appliquerStatiqueRouteEntree(racine, phaseActiveNumero);
    gsap.set(racine.querySelectorAll('.logi-element, .logi-fleche'), { opacity: 1, y: 0, scale: 1 });
    gsap.set(racine.querySelectorAll('[data-etape-piece]'), { opacity: 1, y: 0 });
    gsap.set(racine.querySelectorAll('[data-relais-livrable]'), { opacity: 1, x: 0 });
    const lignesFiche = racine.querySelectorAll('[data-fiche-ligne]');
    if (lignesFiche.length > 0) gsap.set(lignesFiche, { opacity: 1, x: 0 });
    appliquerStatiqueSchemas(racine);
  }

  /** Lance les animations uniques (sans boucle) avec `gsap.context`. */
  function lancerAnimations() {
    if (mmResponsive) {
      mmResponsive.revert();
      mmResponsive = null;
    }
    if (contexte) {
      contexte.revert();
      contexte = null;
    }

    contexte = gsap.context(() => {
      // 1. Entrée route (< 5 s, une seule fois, sans boucle)
      animerRouteEntree(racine, phaseActiveNumero);

      // 2. Logigramme officiel en vue éclatée épinglée (> 1024 px via matchMedia
      // pour nettoyer automatiquement .pin-spacer lors d'un redimensionnement)
      const sceneLogi = racine.querySelector('[data-logi-scene]');
      const elementsLogi = sceneLogi
        ? sceneLogi.querySelectorAll('.logi-element, .logi-fleche')
        : [];
      if (sceneLogi && elementsLogi.length > 0) {
        mmResponsive = gsap.matchMedia();
        mmResponsive.add('(min-width: 1025px)', () => {
          gsap.set(elementsLogi, { opacity: 0, y: 18, scale: 0.96 });
          const tlLogi = gsap.timeline({
            scrollTrigger: {
              trigger: sceneLogi,
              start: 'top 96px',
              end: '+=240',
              pin: true,
              pinSpacing: true,
              scrub: 0.35,
              once: true
            }
          });
          tlLogi.to(elementsLogi, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.14,
            ease: 'power2.out'
          });
        });
        mmResponsive.add('(max-width: 1024px)', () => {
          gsap.set(elementsLogi, { opacity: 0, y: 18, scale: 0.96 });
          gsap.to(elementsLogi, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sceneLogi,
              start: 'top 82%',
              once: true
            }
          });
        });
      }

      // 3. Seconde vue éclatée par étape (6 pièces ; sur mobile ≤ 640 px, visible dès ouverture)
      const mobileReplie =
        window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
      racine.querySelectorAll('[data-etape-section]').forEach((carte) => {
        const pieces = carte.querySelectorAll('[data-etape-piece]');
        if (pieces.length === 0) return;
        if (mobileReplie) {
          gsap.set(pieces, { opacity: 1, y: 0 });
          return;
        }
        gsap.set(pieces, { opacity: 0, y: 16 });
        gsap.to(pieces, {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.07,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: carte,
            start: 'top 80%',
            once: true
          }
        });
      });

      // 3b. Animation de relais du livrable le long de la flèche (changement de rôle)
      racine.querySelectorAll('[data-relais-transition]').forEach((bloc) => {
        const livrable = bloc.querySelector('[data-relais-livrable]');
        if (!livrable) return;
        gsap.set(livrable, { opacity: 0, x: -36 });
        gsap.to(livrable, {
          opacity: 1,
          x: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: bloc,
            start: 'top 84%',
            once: true
          }
        });
      });

      // 4. Remplissage progressif de la fiche de cadrage rubrique par rubrique
      const blocFiche = racine.querySelector('[data-anim-fiche]');
      if (blocFiche) {
        const lignes = blocFiche.querySelectorAll('[data-fiche-ligne]');
        gsap.set(lignes, { opacity: 0, x: -14 });
        gsap.to(lignes, {
          opacity: 1,
          x: 0,
          duration: 0.28,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: blocFiche,
            start: 'top 80%',
            once: true
          }
        });
      }

      // 5. Vues éclatées propres aux phases 2 à 5
      animerSchemasPhase(racine);
    }, racine);
  }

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
