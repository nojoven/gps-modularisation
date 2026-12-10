/**
 * ============================================================================
 *  ANIMATIONS DE L'ACCUEIL (VUES ÉCLATÉES & FRISE) — INNOPIA
 * ============================================================================
 *  Anime une seule fois au défilement (GSAP + ScrollTrigger + DrawSVG) les
 *  six sections explicatives de l'accueil :
 *  - `trois-temps` : ouverture successive des 3 panneaux en vue éclatée ;
 *  - `frise-historique` : tracé de la frise 2022–2029 et apparition des jalons ;
 *  - `geste-pro` : bascule des verbes d'avant vers les verbes d'après ;
 *  - `lego` : éclatement de la formation monobloc en briques puis 3 parcours ;
 *  - `rotation` : éclatement en 1 + 2 semaines puis pose des modules A à D ;
 *  - `exemple-concret` : hiérarchie Bloc › Module › Objectif › Activité,
 *    extinction du bloc acquis et tracé du contournement.
 *
 *  Ces animations se jouent une fois au défilement et obéissent à
 *  `prefers-reduced-motion` ainsi qu'à l'interrupteur de l'en-tête.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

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
 * Fabrique les états statiques et timelines GSAP pour chaque identifiant
 * de section animée de l'accueil.
 *
 * @param {string} type Identifiant (`data-anim-section`).
 * @param {HTMLElement} section Section DOM correspondante.
 * @returns {{statique: () => void, construire: () => gsap.core.Timeline}} Descripteur d'animation.
 */
function obtenirRecetteAnimation(type, section) {
  const optionScroll = {
    scrollTrigger: {
      trigger: section,
      start: 'top 78%',
      once: true
    }
  };

  if (type === 'trois-temps') {
    const centres = section.querySelectorAll('.carte-normandie__centre');
    const trait = section.querySelector('.trois-temps-trait');
    const panneaux = section.querySelectorAll('.panneau-eclate');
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
        const tl = gsap.timeline(optionScroll);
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
    const rail = section.querySelector('.frise-rail-trace');
    const jalons = section.querySelectorAll('.frise-jalon');
    return {
      statique() {
        if (rail) gsap.set(rail, { drawSVG: '0% 100%', opacity: 1 });
        gsap.set(jalons, { opacity: 1, y: 0 });
      },
      construire() {
        if (rail) gsap.set(rail, { drawSVG: '0% 0%', opacity: 1 });
        gsap.set(jalons, { opacity: 0, y: 18 });
        const tl = gsap.timeline(optionScroll);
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
    const avant = section.querySelectorAll('.geste-puce-avant');
    const fleche = section.querySelector('.geste-fleche');
    const apres = section.querySelectorAll('.geste-puce-apres');
    return {
      statique() {
        gsap.set(avant, { opacity: 1, x: 0 });
        if (fleche) gsap.set(fleche, { opacity: 1, scale: 1 });
        gsap.set(apres, { opacity: 1, x: 0, scale: 1 });
      },
      construire() {
        gsap.set(avant, { opacity: 0, x: -16 });
        if (fleche) gsap.set(fleche, { opacity: 0, scale: 0.7 });
        gsap.set(apres, { opacity: 0, x: 18, scale: 0.94 });
        const tl = gsap.timeline(optionScroll);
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
        return tl;
      }
    };
  }

  if (type === 'lego') {
    const briques = section.querySelectorAll('.lego-brique');
    const parcours = section.querySelectorAll('.lego-parcours');
    const cert = section.querySelector('.lego-certification');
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
        const tl = gsap.timeline(optionScroll);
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

  if (type === 'rotation') {
    const pieces = section.querySelectorAll('.rotation-piece');
    const trace = section.querySelector('.rotation-route-trace');
    const stages = section.querySelectorAll('.rotation-stage');
    const modules = section.querySelectorAll('.rotation-module');
    return {
      statique() {
        gsap.set(pieces, { opacity: 1, x: 0 });
        if (trace) gsap.set(trace, { drawSVG: '0% 100%', opacity: 1 });
        gsap.set(stages, { opacity: 1, y: 0 });
        gsap.set(modules, { opacity: 1, y: 0 });
      },
      construire() {
        gsap.set(pieces, { opacity: 0, x: -24 });
        if (trace) gsap.set(trace, { drawSVG: '0% 0%', opacity: 1 });
        gsap.set(stages, { opacity: 0, y: 12 });
        gsap.set(modules, { opacity: 0, y: -18 });
        const tl = gsap.timeline(optionScroll);
        tl.to(pieces, { opacity: 1, x: 0, duration: 0.4, stagger: 0.16, ease: 'power2.out' });
        if (trace) {
          tl.to(trace, { drawSVG: '0% 100%', duration: 0.65, ease: 'power2.out' }, '-=0.1');
        }
        tl.to(stages, { opacity: 1, y: 0, duration: 0.34, stagger: 0.14, ease: 'power2.out' }, '-=0.45');
        tl.to(modules, { opacity: 1, y: 0, duration: 0.36, stagger: 0.12, ease: 'back.out(1.4)' });
        return tl;
      }
    };
  }

  // `exemple-concret`
  const niveaux = section.querySelectorAll('.exemple-niveau');
  const blocAcquis = section.querySelector('.exemple-bloc-acquis');
  const contour = section.querySelector('.exemple-route-contour');
  return {
    statique() {
      gsap.set(niveaux, { opacity: 1, y: 0 });
      if (blocAcquis) gsap.set(blocAcquis, { opacity: 0.55 });
      if (contour) gsap.set(contour, { drawSVG: '0% 100%', opacity: 1 });
    },
    construire() {
      gsap.set(niveaux, { opacity: 0, y: -14 });
      if (blocAcquis) gsap.set(blocAcquis, { opacity: 1 });
      if (contour) gsap.set(contour, { drawSVG: '0% 0%', opacity: 1 });
      const tl = gsap.timeline(optionScroll);
      tl.to(niveaux, { opacity: 1, y: 0, duration: 0.36, stagger: 0.14, ease: 'power2.out' });
      if (blocAcquis) {
        tl.to(blocAcquis, { opacity: 0.55, duration: 0.45, ease: 'power2.out' });
      }
      if (contour) {
        tl.to(contour, { drawSVG: '0% 100%', duration: 0.85, ease: 'power2.inOut' }, '-=0.25');
      }
      return tl;
    }
  };
}

/**
 * Initialise les animations uniques au défilement des sections de l'accueil,
 * en respectant `prefers-reduced-motion` et l'interrupteur de l'en-tête.
 *
 * @param {ParentNode} [racine=document] Racine DOM contenant les sections.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage global.
 */
export function initialiserAnimationsAccueil(racine = document) {
  const sections = Array.from(racine.querySelectorAll('[data-anim-section]'));
  const controleurs = [];

  for (const section of sections) {
    const type = section.dataset.animSection;
    const recette = obtenirRecetteAnimation(type, section);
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
