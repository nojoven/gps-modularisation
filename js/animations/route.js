/**
 * ============================================================================
 *  ANIMATION DE LA ROUTE GPS (DrawSVG + MotionPath) — INNOPIA
 * ============================================================================
 *  Démarre automatiquement au chargement :
 *  1. les 5 tronçons colorés se dessinent en continu, les 20 points, 6 losanges
 *     et 5 étiquettes s'allument ;
 *  2. le marqueur GPS parcourt ensuite les cinq phases le long du tracé
 *     (boucle douce avec pause à l'arrivée).
 *  Un unique bouton pause discret (visible au survol et au focus clavier)
 *  met en pause ou reprend l'animation. Repli statique complet si
 *  `prefers-reduced-motion` ou interrupteur « Animations : réduites ».
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import { DrawSVGPlugin } from '../../vendor/gsap/DrawSVGPlugin.js';
import { MotionPathPlugin } from '../../vendor/gsap/MotionPathPlugin.js';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=9.22';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

/**
 * Indique si les animations doivent être réduites (interrupteur global
 * ou préférence système `prefers-reduced-motion`).
 *
 * @returns {boolean} `true` si le mode animations réduites est actif.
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
 * Met à jour l'icône, l'infobulle, `aria-pressed` et le nom accessible du
 * bouton de lecture.
 *
 * @param {HTMLButtonElement|null} bouton Bouton de lecture.
 * @param {boolean} enPause `true` si l'animation est en pause.
 */
function majBoutonPause(bouton, enPause) {
  if (!bouton) {
    return;
  }
  const libelle = enPause
    ? "Lancer l'animation"
    : "Mettre en pause l'animation";
  const infobulle = enPause ? 'Lancer' : 'Mettre en pause';
  bouton.setAttribute('aria-pressed', String(enPause));
  bouton.setAttribute('aria-label', libelle);
  bouton.setAttribute('title', libelle);
  bouton.setAttribute('data-infobulle', infobulle);
  bouton.innerHTML = pictogrammeSvg(enPause ? 'lecture' : 'pause', {
    taille: 15
  });
}

/**
 * Anime une route SVG montée par `js/vues/route.js`.
 *
 * @param {HTMLElement} conteneur Conteneur racine du composant route.
 * @param {object} [options={}] Options de déclenchement.
 * @param {boolean} [options.declencheurScroll=false] `true` pour déclencher au défilement.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage.
 */
export function animerRouteSvg(conteneur, { declencheurScroll = false } = {}) {
  const cheminGlobal = conteneur.querySelector('.route-chemin-global');
  const troncons = conteneur.querySelectorAll('.route-troncon-chemin');
  const points = conteneur.querySelectorAll('.route-point-etape');
  const marqueur = conteneur.querySelector('.route-marqueur-gps');
  const etiquettes = conteneur.querySelectorAll('.route-etiquette-hero');
  const boutonPause = conteneur.querySelector('[data-action="pause-route"]');

  if (troncons.length === 0) {
    return { detruire() {} };
  }

  let timelineIntro = null;
  let timelineParcours = null;
  let enPause = false;

  /** Arrête proprement les timelines en cours. */
  function nettoyerTimelines() {
    if (timelineIntro) {
      timelineIntro.kill();
      timelineIntro = null;
    }
    if (timelineParcours) {
      timelineParcours.kill();
      timelineParcours = null;
    }
  }

  function signalerFin() {
    enPause = true;
    majBoutonPause(boutonPause, true);
  }

  /** Affiche immédiatement la route complète en mode statique. */
  function appliquerStatique() {
    nettoyerTimelines();
    signalerFin();
    gsap.set(troncons, { drawSVG: '0% 100%', opacity: 1 });
    gsap.set(points, { opacity: 1, scale: 1, transformOrigin: 'center center' });
    if (etiquettes.length > 0) {
      gsap.set(etiquettes, { opacity: 1, y: 0 });
    }
    if (marqueur && cheminGlobal) {
      gsap.set(marqueur, {
        opacity: 1,
        motionPath: {
          path: cheminGlobal,
          align: cheminGlobal,
          alignOrigin: [0.5, 1],
          start: 0,
          end: 0
        }
      });
    }
    if (boutonPause) {
      boutonPause.hidden = true;
    }
  }

  /** Construit et lance l'animation : tracé de la route puis parcours doux du marqueur. */
  function lancerAnimation(avecScroll) {
    nettoyerTimelines();
    enPause = false;
    if (boutonPause) {
      boutonPause.hidden = false;
    }
    majBoutonPause(boutonPause, false);

    gsap.set(troncons, { drawSVG: '0% 0%', opacity: 1 });
    gsap.set(points, { opacity: 0, scale: 0.65, transformOrigin: 'center center' });
    if (etiquettes.length > 0) {
      gsap.set(etiquettes, { opacity: 0, y: 6 });
    }
    if (marqueur && cheminGlobal) {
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

    const configTl = avecScroll
      ? {
          scrollTrigger: {
            trigger: conteneur,
            start: 'top 82%',
            once: true
          }
        }
      : {};

    const intro = gsap.timeline({
      ...configTl,
      onComplete() {
        if (!marqueur || !cheminGlobal || estAnimationReduite()) {
          signalerFin();
          return;
        }
        // Boucle douce du marqueur le long des cinq phases, avec arrêt calme à l'arrivée
        const boucle = gsap.timeline({ repeat: -1, repeatDelay: 2.6, onComplete: signalerFin });
        boucle.to(marqueur, {
          duration: 4.8,
          ease: 'power1.inOut',
          motionPath: {
            path: cheminGlobal,
            align: cheminGlobal,
            alignOrigin: [0.5, 1],
            start: 0,
            end: 1
          }
        });
        // Courte pause à l'arrivée avant de revenir discrètement au départ
        boucle.to(marqueur, { opacity: 0, duration: 0.45, delay: 1.8 });
        boucle.set(marqueur, {
          motionPath: {
            path: cheminGlobal,
            align: cheminGlobal,
            alignOrigin: [0.5, 1],
            start: 0,
            end: 0
          }
        });
        boucle.to(marqueur, { opacity: 1, duration: 0.45 });

        if (enPause) {
          boucle.pause();
        }
        timelineParcours = boucle;
      }
    });

    // 1. Les 5 tronçons colorés se dessinent en continu
    intro.to(troncons, {
      drawSVG: '0% 100%',
      duration: 0.4,
      stagger: 0.2,
      ease: 'power2.out'
    });

    // 2. Les 20 points de passage et 6 losanges apparaissent
    intro.to(
      points,
      {
        opacity: 1,
        scale: 1,
        duration: 0.22,
        stagger: 0.035,
        ease: 'back.out(1.5)'
      },
      0.16
    );

    // 3. Les 5 étiquettes reliées à leur tronçon apparaissent
    if (etiquettes.length > 0) {
      intro.to(
        etiquettes,
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          stagger: 0.09,
          ease: 'power2.out'
        },
        0.32
      );
    }

    // 4. Le marqueur GPS se pose au départ avant d'entamer son parcours
    if (marqueur) {
      intro.to(marqueur, { opacity: 1, duration: 0.35, ease: 'power2.out' }, '-=0.15');
    }

    timelineIntro = intro;
  }

  boutonPause?.addEventListener('click', () => {
    if (estAnimationReduite()) return;
    const active = timelineParcours ?? timelineIntro;
    if (!active || active.totalProgress() === 1) {
      lancerAnimation(false);
      return;
    }
    enPause = !enPause;
    active.paused(enPause);
    majBoutonPause(boutonPause, enPause);
  });

  // Synchronisation avec prefers-reduced-motion et l'interrupteur de l'en-tête
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', () => {
    appliquerStatique();
  });

  const surChangementAnimations = (evenement) => {
    if (evenement.detail?.reduites) {
      appliquerStatique();
    } else {
      lancerAnimation(false);
    }
  };
  window.addEventListener('gps:animations-changees', surChangementAnimations);

  if (estAnimationReduite()) {
    appliquerStatique();
  } else {
    lancerAnimation(declencheurScroll);
  }

  return {
    detruire() {
      nettoyerTimelines();
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangementAnimations);
    }
  };
}
