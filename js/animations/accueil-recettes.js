/**
 * ============================================================================
 *  RECETTES D'ANIMATIONS (ACCUEIL & LA MODULARISATION) — GPS INNOPIA
 * ============================================================================
 *  Définit, pour chaque zone animée de `index.html` et `modularisation.html`,
 *  son état statique final (animations réduites) et sa timeline GSAP unique
 *  (sans boucle) : `trois-temps`, `frise-historique`, `geste-pro`, `lego`.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import { DrawSVGPlugin } from '../../vendor/gsap/DrawSVGPlugin.js';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

/**
 * Fabrique l'état statique et la timeline GSAP pour une zone animée donnée.
 *
 * @param {string} type Identifiant (`trois-temps`, `frise-historique`, `geste-pro`, `lego`).
 * @param {HTMLElement} conteneur Élément DOM contenant les pièces à animer.
 * @param {boolean} [avecScrollTrigger=true] Lie la timeline au défilement si vrai, sinon joue immédiatement.
 * @returns {{statique: () => void, construire: () => gsap.core.Timeline}} Recette d'animation.
 */
export function obtenirRecetteAnimation(type, conteneur, avecScrollTrigger = true) {
  const optionsTimeline = avecScrollTrigger
    ? {
        scrollTrigger: {
          trigger: conteneur,
          start: 'top 80%',
          once: true
        }
      }
    : {};

  if (type === 'trois-temps') {
    const centres = conteneur.querySelectorAll('.carte-normandie__centre');
    const trait = conteneur.querySelector('.trois-temps-trait');
    const panneaux = conteneur.querySelectorAll('.panneau-eclate');
    return {
      statique() {
        if (centres.length > 0) gsap.set(centres, { opacity: 1, scale: 1 });
        if (trait) gsap.set(trait, { drawSVG: '0% 100%', opacity: 1 });
        gsap.set(panneaux, { opacity: 1, y: 0, scale: 1 });
      },
      construire() {
        if (centres.length > 0) {
          gsap.set(centres, { opacity: 0, scale: 0.85, transformOrigin: 'center center' });
        }
        if (trait) gsap.set(trait, { drawSVG: '0% 0%', opacity: 1 });
        gsap.set(panneaux, { opacity: 0, y: 22, scale: 0.96 });
        const tl = gsap.timeline(optionsTimeline);
        if (centres.length > 0) {
          tl.to(centres, {
            opacity: 1,
            scale: 1,
            duration: 0.36,
            stagger: 0.11,
            ease: 'power2.out'
          });
        }
        if (trait) {
          tl.to(trait, { drawSVG: '0% 100%', duration: 0.7, ease: 'power2.out' }, 0.15);
        }
        tl.to(
          panneaux,
          { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.22, ease: 'power2.out' },
          0.2
        );
        return tl;
      }
    };
  }

  if (type === 'frise-historique') {
    const rail = conteneur.querySelector('.frise-rail-trace');
    const jalons = conteneur.querySelectorAll('.frise-jalon');
    return {
      statique() {
        if (rail) gsap.set(rail, { drawSVG: '0% 100%', opacity: 1 });
        gsap.set(jalons, { opacity: 1, y: 0 });
      },
      construire() {
        if (rail) gsap.set(rail, { drawSVG: '0% 0%', opacity: 1 });
        gsap.set(jalons, { opacity: 0, y: 18 });
        const tl = gsap.timeline(optionsTimeline);
        if (rail) {
          tl.to(rail, { drawSVG: '0% 100%', duration: 0.95, ease: 'power2.out' });
        }
        tl.to(
          jalons,
          { opacity: 1, y: 0, duration: 0.36, stagger: 0.16, ease: 'power2.out' },
          0.1
        );
        return tl;
      }
    };
  }

  if (type === 'geste-pro') {
    const avant = conteneur.querySelectorAll('.geste-puce-avant');
    const fleche = conteneur.querySelector('.geste-fleche');
    const apres = conteneur.querySelectorAll('.geste-puce-apres');
    const rncpNoeuds = conteneur.querySelectorAll('.rncp-noeud');
    const rncpLiens = conteneur.querySelectorAll('.rncp-lien');
    const rncpAttributs = conteneur.querySelectorAll('.rncp-attribut');
    return {
      statique() {
        gsap.set(avant, { opacity: 1, x: 0 });
        if (fleche) gsap.set(fleche, { opacity: 1, scale: 1 });
        gsap.set(apres, { opacity: 1, x: 0, scale: 1 });
        if (rncpNoeuds.length > 0) gsap.set(rncpNoeuds, { opacity: 1, y: 0 });
        if (rncpLiens.length > 0) gsap.set(rncpLiens, { opacity: 1 });
        if (rncpAttributs.length > 0) gsap.set(rncpAttributs, { opacity: 1, y: 0, scale: 1 });
      },
      construire() {
        gsap.set(avant, { opacity: 0, x: -16 });
        if (fleche) gsap.set(fleche, { opacity: 0, scale: 0.7 });
        gsap.set(apres, { opacity: 0, x: 18, scale: 0.94 });
        if (rncpNoeuds.length > 0) gsap.set(rncpNoeuds, { opacity: 0, y: -10 });
        if (rncpLiens.length > 0) gsap.set(rncpLiens, { opacity: 0 });
        if (rncpAttributs.length > 0) {
          gsap.set(rncpAttributs, { opacity: 0, y: 10, scale: 0.96, transformOrigin: 'center center' });
        }
        const tl = gsap.timeline(optionsTimeline);
        tl.to(avant, { opacity: 1, x: 0, duration: 0.32, stagger: 0.1, ease: 'power2.out' });
        if (fleche) {
          tl.to(fleche, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.6)' });
        }
        tl.to(apres, {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.34,
          stagger: 0.1,
          ease: 'power2.out'
        });
        if (rncpNoeuds.length > 0) {
          tl.to(
            rncpNoeuds,
            { opacity: 1, y: 0, duration: 0.34, stagger: 0.14, ease: 'power2.out' },
            '-=0.15'
          );
        }
        if (rncpLiens.length > 0) {
          tl.to(rncpLiens, { opacity: 1, duration: 0.24, stagger: 0.1, ease: 'power1.out' }, '-=0.35');
        }
        if (rncpAttributs.length > 0) {
          tl.to(
            rncpAttributs,
            { opacity: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.08, ease: 'power2.out' },
            '-=0.1'
          );
        }
        return tl;
      }
    };
  }

  // `lego`
  const briques = conteneur.querySelectorAll('.lego-brique');
  const parcours = conteneur.querySelectorAll('.lego-parcours');
  const cert = conteneur.querySelector('.lego-certification');
  return {
    statique() {
      gsap.set(briques, { opacity: 1, x: 0, y: 0, scale: 1 });
      gsap.set(parcours, { opacity: 1, x: 0 });
      if (cert) gsap.set(cert, { opacity: 1, scale: 1 });
    },
    construire() {
      gsap.set(briques, { opacity: 0, x: -34, scale: 0.88, transformOrigin: 'center center' });
      gsap.set(parcours, { opacity: 0, x: -16 });
      if (cert) gsap.set(cert, { opacity: 0, scale: 0.9, transformOrigin: 'center center' });
      const tl = gsap.timeline(optionsTimeline);
      tl.to(briques, {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.38,
        stagger: 0.07,
        ease: 'back.out(1.3)'
      });
      tl.to(parcours, {
        opacity: 1,
        x: 0,
        duration: 0.36,
        stagger: 0.15,
        ease: 'power2.out'
      });
      if (cert) {
        tl.to(cert, { opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.5)' });
      }
      return tl;
    }
  };
}
