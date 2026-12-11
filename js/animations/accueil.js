/**
 * ============================================================================
 *  ANIMATIONS DE L'ACCUEIL (VUES ÉCLATÉES, FRISE ET ONGLETS) — INNOPIA
 * ============================================================================
 *  Anime une seule fois (GSAP + ScrollTrigger + DrawSVG), sans aucune boucle :
 *  - Sections au défilement (`[data-anim-section]`) :
 *    - `trois-temps` : points de la carte de Normandie + 3 panneaux éclatés ;
 *    - `frise-historique` : tracé de la frise 2022–2029 et jalons ;
 *    - `geste-pro` : bascule des verbes d'avant vers les verbes d'après.
 *  - Onglets « Comprendre la modularisation » (`[data-anim-onglet]`) :
 *    - `lego`, `rotation`, `exemple-concret` : chaque animation se joue
 *      UNE SEULE FOIS à l'ouverture de son onglet (et au premier défilement
 *      pour l'onglet initialement ouvert).
 *
 *  Obéit à `prefers-reduced-motion` et à l'interrupteur global de l'en-tête.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import { DrawSVGPlugin } from '../../vendor/gsap/DrawSVGPlugin.js';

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
 * Fabrique l'état statique et la timeline GSAP pour une zone animée donnée.
 *
 * @param {string} type Identifiant (`trois-temps`, `frise-historique`, `geste-pro`, `lego`, `rotation`, `exemple-concret`).
 * @param {HTMLElement} conteneur Élément DOM contenant les pièces à animer.
 * @param {boolean} [avecScrollTrigger=true] Lie la timeline au défilement si vrai, sinon joue immédiatement.
 * @returns {{statique: () => void, construire: () => gsap.core.Timeline}} Recette d'animation.
 */
function obtenirRecetteAnimation(type, conteneur, avecScrollTrigger = true) {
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
        return tl;
      }
    };
  }

  if (type === 'lego') {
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

  if (type === 'rotation') {
    const pieces = conteneur.querySelectorAll('.rotation-piece');
    const trace = conteneur.querySelector('.rotation-route-trace');
    const stages = conteneur.querySelectorAll('.rotation-stage');
    const modules = conteneur.querySelectorAll('.rotation-module');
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
        const tl = gsap.timeline(optionsTimeline);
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
  const niveaux = conteneur.querySelectorAll('.exemple-niveau');
  const blocAcquis = conteneur.querySelector('.exemple-bloc-acquis');
  const contour = conteneur.querySelector('.exemple-route-contour');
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
      const tl = gsap.timeline(optionsTimeline);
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
