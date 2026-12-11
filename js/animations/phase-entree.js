/**
 * ============================================================================
 *  ANIMATION D'ENTRÉE DE ROUTE SUR LES PAGES DE PHASE — GPS INNOPIA
 * ============================================================================
 *  Dessine les cinq tronçons de la route d'entrée et fait rouler le marqueur
 *  GPS jusqu'à la phase active (une seule fois, en moins de 5 s, sans boucle).
 */

import { gsap } from '../../vendor/gsap/index.js';
import { DrawSVGPlugin } from '../../vendor/gsap/DrawSVGPlugin.js';
import { MotionPathPlugin } from '../../vendor/gsap/MotionPathPlugin.js';

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

/** Position approximative (0 à 1) de chaque phase sur la route horizontale d'entrée. */
const POSITION_SUR_ROUTE = Object.freeze({
  1: 0.06,
  2: 0.28,
  3: 0.52,
  4: 0.72,
  5: 0.92
});

/**
 * Place la route d'entrée et le marqueur GPS dans leur état final statique.
 *
 * @param {HTMLElement} racine Élément racine de la page de phase.
 * @param {number} phaseActiveNumero Numéro de la phase active (1 à 5).
 */
export function appliquerStatiqueRouteEntree(racine, phaseActiveNumero) {
  const troncons = racine.querySelectorAll('.route-entree-troncon');
  const etiquetteActive = racine.querySelector('.route-entree-etiquette.est-phase-active');
  const marqueur = racine.querySelector('.route-entree-marqueur');
  const cheminGlobal = racine.querySelector('.route-entree-chemin-global');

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
}

/**
 * Anime une seule fois la route d'entrée et la course du marqueur GPS
 * jusqu'à la phase active (à appeler dans un `gsap.context`).
 *
 * @param {HTMLElement} racine Élément racine de la page de phase.
 * @param {number} phaseActiveNumero Numéro de la phase active (1 à 5).
 */
export function animerRouteEntree(racine, phaseActiveNumero) {
  const troncons = racine.querySelectorAll('.route-entree-troncon');
  const tronconActif = racine.querySelector('.route-entree-troncon.est-phase-active');
  const etiquetteActive = racine.querySelector('.route-entree-etiquette.est-phase-active');
  const marqueur = racine.querySelector('.route-entree-marqueur');
  const cheminGlobal = racine.querySelector('.route-entree-chemin-global');

  if (troncons.length === 0 || !cheminGlobal) {
    return;
  }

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
