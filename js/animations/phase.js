/**
 * ============================================================================
 *  ANIMATIONS DES PAGES DE PHASE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Toutes les animations de cette page se jouent UNE SEULE FOIS au chargement
 *  ou au défilement, sans aucune boucle, et obéissent à `prefers-reduced-motion`
 *  ainsi qu'à l'interrupteur de l'en-tête (`gps:animations-changees`) :
 *  1. Entrée route (< 5 s) : tracé des 5 phases, le marqueur roule jusqu'à la
 *     phase active qui s'allume ;
 *  2. Logigramme officiel en vue éclatée épinglée (`ScrollTrigger pin` sur
 *     bureau > 1024 px) : le bloc fermé s'ouvre sur les cases et flèches ;
 *  3. Vue éclatée de chaque étape (6 pièces) + glissement du livrable en relais ;
 *  4. Remplissage de la fiche de cadrage rubrique par rubrique (3 rubriques
 *     critiques allumées en orange).
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import { DrawSVGPlugin } from '../../vendor/gsap/DrawSVGPlugin.js';
import { MotionPathPlugin } from '../../vendor/gsap/MotionPathPlugin.js';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

/** Position approximative (0 à 1) de chaque phase sur la route horizontale d'entrée. */
const POSITION_SUR_ROUTE = Object.freeze({
  1: 0.06,
  2: 0.28,
  3: 0.52,
  4: 0.72,
  5: 0.92
});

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

  /** Affiche immédiatement tous les éléments dans leur état final statique. */
  function appliquerStatique() {
    if (contexte) {
      contexte.revert();
      contexte = null;
    }

    const troncons = racine.querySelectorAll('.route-entree-troncon');
    const etiquetteActive = racine.querySelector('.route-entree-etiquette.est-phase-active');
    const marqueur = racine.querySelector('.route-entree-marqueur');
    const cheminGlobal = racine.querySelector('.route-entree-chemin-global');
    const casesLogi = racine.querySelectorAll('.logi-element, .logi-fleche');
    const pieces = racine.querySelectorAll('[data-etape-piece]');
    const relais = racine.querySelectorAll('[data-relais-livrable]');
    const lignesFiche = racine.querySelectorAll('[data-fiche-ligne]');
    const elementsSchema = racine.querySelectorAll('[data-schema-element]');
    const feuillesSchema = racine.querySelectorAll('[data-schema-feuille]');
    const tracesSchema = racine.querySelectorAll('.schema-trace-svg');
    const jetonsCode = racine.querySelectorAll('[data-code-jeton]');
    const lignesLogiComplet = racine.querySelectorAll('[data-logi-complet-phase]');

    gsap.set(troncons, { drawSVG: '0% 100%' });
    if (etiquetteActive) gsap.set(etiquetteActive, { scale: 1, opacity: 1 });
    if (marqueur && cheminGlobal) {
      const fin = POSITION_SUR_ROUTE[phaseActiveNumero] ?? 0.06;
      gsap.set(marqueur, {
        opacity: 1,
        motionPath: {
          path: cheminGlobal,
          align: cheminGlobal,
          alignOrigin: [0.5, 1],
          start: fin,
          end: fin
        }
      });
    }
    gsap.set(casesLogi, { opacity: 1, y: 0, scale: 1 });
    gsap.set(pieces, { opacity: 1, y: 0 });
    gsap.set(relais, { opacity: 1, x: 0 });
    gsap.set(lignesFiche, { opacity: 1, x: 0 });
    gsap.set(elementsSchema, { opacity: 1, y: 0, x: 0, scale: 1 });
    gsap.set(feuillesSchema, { opacity: 1, x: 0 });
    gsap.set(tracesSchema, { drawSVG: '0% 100%', opacity: 1 });
    gsap.set(jetonsCode, { opacity: 1, x: 0 });
    gsap.set(lignesLogiComplet, { opacity: 1, y: 0 });
  }

  /** Lance les animations uniques (sans boucle) avec `gsap.context`. */
  function lancerAnimations() {
    if (contexte) {
      contexte.revert();
      contexte = null;
    }

    contexte = gsap.context(() => {
      // 1. Entrée route (< 5 s, une seule fois, sans boucle)
      const troncons = racine.querySelectorAll('.route-entree-troncon');
      const tronconActif = racine.querySelector('.route-entree-troncon.est-phase-active');
      const etiquetteActive = racine.querySelector('.route-entree-etiquette.est-phase-active');
      const marqueur = racine.querySelector('.route-entree-marqueur');
      const cheminGlobal = racine.querySelector('.route-entree-chemin-global');

      if (troncons.length > 0 && cheminGlobal) {
        const positionCible = POSITION_SUR_ROUTE[phaseActiveNumero] ?? 0.06;
        gsap.set(troncons, { drawSVG: '0% 0%' });
        if (marqueur) {
          gsap.set(marqueur, {
            opacity: 0,
            motionPath: {
              path: cheminGlobal,
              align: cheminGlobal,
              alignOrigin: [0.5, 1],
              start: 0,
              end: 0
            }
          });
        }

        const tlRoute = gsap.timeline();
        tlRoute.to(troncons, {
          drawSVG: '0% 100%',
          duration: 0.35,
          stagger: 0.14,
          ease: 'power2.out'
        });

        if (marqueur) {
          tlRoute.to(marqueur, { opacity: 1, duration: 0.2 }, 0.15);
          tlRoute.to(
            marqueur,
            {
              duration: Math.max(0.75, positionCible * 2.1),
              ease: 'power2.inOut',
              motionPath: {
                path: cheminGlobal,
                align: cheminGlobal,
                alignOrigin: [0.5, 1],
                start: 0,
                end: positionCible
              }
            },
            0.35
          );
        }

        if (tronconActif) {
          tlRoute.fromTo(
            tronconActif,
            { opacity: 0.45 },
            { opacity: 1, duration: 0.35, ease: 'power2.out' },
            '-=0.15'
          );
        }
        if (etiquetteActive) {
          tlRoute.fromTo(
            etiquetteActive,
            { scale: 0.94, transformOrigin: 'center center' },
            { scale: 1, duration: 0.35, ease: 'back.out(1.6)' },
            '-=0.2'
          );
        }
      }

      // 2. Logigramme officiel en vue éclatée épinglée (ScrollTrigger pin > 1024 px)
      // Ciblage strictement limité à `sceneLogi` (ne touche jamais `#logigramme-complet`).
      const sceneLogi = racine.querySelector('[data-logi-scene]');
      const elementsLogi = sceneLogi
        ? sceneLogi.querySelectorAll('.logi-element, .logi-fleche')
        : [];
      if (sceneLogi && elementsLogi.length > 0) {
        const bureau = window.matchMedia && window.matchMedia('(min-width: 1025px)').matches;
        gsap.set(elementsLogi, { opacity: 0, y: 18, scale: 0.96 });

        if (bureau) {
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
        } else {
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
        }
      }

      // 3. Seconde vue éclatée par étape (6 pièces — sur mobile ≤ 640 px, le détail
      // démarre replié et doit être immédiatement visible dès l'ouverture)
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

      // 5. Vues éclatées propres aux phases 2 à 5 (une seule fois, sans boucle)
      racine.querySelectorAll('[data-anim-schema]').forEach((blocSchema) => {
        const type = blocSchema.dataset.animSchema;

        const elements = blocSchema.querySelectorAll('[data-schema-element]');
        if (elements.length > 0) {
          gsap.set(elements, { opacity: 0, y: 18 });
          gsap.to(elements, {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: blocSchema,
              start: 'top 80%',
              once: true
            }
          });
        }

        const feuilles = blocSchema.querySelectorAll('[data-schema-feuille]');
        if (feuilles.length > 0) {
          gsap.set(feuilles, { opacity: 0, x: -22 });
          gsap.to(feuilles, {
            opacity: 1,
            x: 0,
            duration: 0.34,
            stagger: 0.09,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: feuilles[0],
              start: 'top 84%',
              once: true
            }
          });
        }

        const traces = blocSchema.querySelectorAll('.schema-trace-svg');
        if (traces.length > 0) {
          gsap.set(traces, { drawSVG: '0% 0%' });
          gsap.to(traces, {
            drawSVG: '0% 100%',
            duration: 1.05,
            stagger: 0.18,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: blocSchema,
              start: 'top 78%',
              once: true
            }
          });
        }

        if (type === 'integrer') {
          const jetons = blocSchema.querySelectorAll('[data-code-jeton]');
          const decalages = [-44, 38, -28];
          jetons.forEach((jeton, idx) => {
            gsap.set(jeton, { opacity: 0, x: decalages[idx % decalages.length] });
          });
          if (jetons.length > 0) {
            gsap.to(jetons, {
              opacity: 1,
              x: 0,
              duration: 0.65,
              stagger: 0.14,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: blocSchema,
                start: 'top 80%',
                once: true
              }
            });
          }
        }

        if (type === 'logigramme-complet') {
          blocSchema.querySelectorAll('[data-logi-complet-phase]').forEach((ligne) => {
            gsap.fromTo(
              ligne,
              { opacity: 0, y: 16 },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: ligne,
                  start: 'top 92%',
                  once: true
                }
              }
            );
          });
        }
      });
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
