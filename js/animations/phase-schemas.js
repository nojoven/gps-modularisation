/**
 * ============================================================================
 *  ANIMATIONS DES SCHÉMAS PROPRES AUX PHASES 2 À 5 — GPS INNOPIA
 * ============================================================================
 *  Gère l'état statique et les animations uniques au défilement (GSAP +
 *  ScrollTrigger + DrawSVG) pour les vues éclatées spécifiques des phases
 *  Concevoir, Identifier, Produire, Intégrer et le logigramme complet.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import { DrawSVGPlugin } from '../../vendor/gsap/DrawSVGPlugin.js';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

/**
 * Place tous les éléments des schémas spécifiques dans leur état final statique.
 *
 * @param {HTMLElement} racine Élément racine de la page de phase.
 */
export function appliquerStatiqueSchemas(racine) {
  const elementsSchema = racine.querySelectorAll('[data-schema-element]');
  const feuillesSchema = racine.querySelectorAll('[data-schema-feuille]');
  const tracesSchema = racine.querySelectorAll('.schema-trace-svg');
  const jetonsCode = racine.querySelectorAll('[data-code-jeton]');
  const lignesLogiComplet = racine.querySelectorAll('[data-logi-complet-phase]');
  const niveauxExemple = racine.querySelectorAll('.exemple-niveau');
  const blocAcquisExemple = racine.querySelectorAll('.exemple-bloc-acquis');
  const contourExemple = racine.querySelectorAll('.exemple-route-contour');

  gsap.set(elementsSchema, { opacity: 1, y: 0, x: 0, scale: 1 });
  gsap.set(feuillesSchema, { opacity: 1, x: 0 });
  gsap.set(tracesSchema, { drawSVG: '0% 100%', opacity: 1 });
  gsap.set(jetonsCode, { opacity: 1, x: 0 });
  gsap.set(lignesLogiComplet, { opacity: 1, y: 0 });
  if (niveauxExemple.length > 0) gsap.set(niveauxExemple, { opacity: 1, y: 0 });
  if (blocAcquisExemple.length > 0) gsap.set(blocAcquisExemple, { opacity: 0.55 });
  if (contourExemple.length > 0) gsap.set(contourExemple, { drawSVG: '0% 100%', opacity: 1 });
}

/**
 * Enregistre les animations uniques au défilement de tous les blocs
 * `[data-anim-schema]` présents dans `racine` (à appeler dans un `gsap.context`).
 *
 * @param {HTMLElement} racine Élément racine de la page de phase.
 */
export function animerSchemasPhase(racine) {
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

    if (type === 'exemple-concret') {
      const niveaux = blocSchema.querySelectorAll('.exemple-niveau');
      const blocAcquis = blocSchema.querySelector('.exemple-bloc-acquis');
      const contour = blocSchema.querySelector('.exemple-route-contour');
      gsap.set(niveaux, { opacity: 0, y: -14 });
      if (blocAcquis) gsap.set(blocAcquis, { opacity: 1 });
      if (contour) gsap.set(contour, { drawSVG: '0% 0%', opacity: 1 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: blocSchema,
          start: 'top 80%',
          once: true
        }
      });
      tl.to(niveaux, { opacity: 1, y: 0, duration: 0.36, stagger: 0.14, ease: 'power2.out' });
      if (blocAcquis) {
        tl.to(blocAcquis, { opacity: 0.55, duration: 0.45, ease: 'power2.out' });
      }
      if (contour) {
        tl.to(contour, { drawSVG: '0% 100%', duration: 0.85, ease: 'power2.inOut' }, '-=0.25');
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
}
