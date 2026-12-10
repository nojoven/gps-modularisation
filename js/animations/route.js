/**
 * ============================================================================
 *  ANIMATION DE LA ROUTE GPS (DrawSVG + ScrollTrigger) — INNOPIA
 * ============================================================================
 *  Dessine progressivement les cinq tronçons colorés de la route, fait
 *  apparaître les 20 points de passage, les 6 postes de contrôle en losange,
 *  les étiquettes accrochées et pose le marqueur GPS. Commandes discrètes par
 *  icônes (pause/reprendre, rejouer, passer). Repli statique complet si
 *  animations réduites.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=4.1';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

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
 * Met à jour l'icône, l'infobulle et le nom accessible du bouton pause/reprendre.
 *
 * @param {HTMLButtonElement|null} bouton Bouton pause/reprendre.
 * @param {boolean} enPause `true` si l'animation est en pause.
 */
function majBoutonPause(bouton, enPause) {
  if (!bouton) {
    return;
  }
  const libelle = enPause
    ? "Reprendre l'animation"
    : "Mettre en pause l'animation";
  const infobulle = enPause ? 'Reprendre' : 'Mettre en pause';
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
 * @param {boolean} [options.declencheurScroll=true] `true` pour déclencher au défilement.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage.
 */
export function animerRouteSvg(conteneur, { declencheurScroll = true } = {}) {
  const troncons = conteneur.querySelectorAll('.route-troncon-chemin');
  const points = conteneur.querySelectorAll('.route-point-etape');
  const marqueur = conteneur.querySelector('.route-marqueur-gps');
  const etiquettes = conteneur.querySelectorAll('.route-etiquette-hero');
  const barreControles = conteneur.querySelector('.route-controles');
  const boutonPause = conteneur.querySelector('[data-action="pause-route"]');
  const boutonRejouer = conteneur.querySelector('[data-action="rejouer-route"]');
  const boutonPasser = conteneur.querySelector('[data-action="passer-route"]');

  if (troncons.length === 0) {
    return { detruire() {} };
  }

  let timeline = null;

  /** Affiche immédiatement la route complète en mode statique. */
  function appliquerStatique() {
    if (timeline) {
      timeline.kill();
      timeline = null;
    }
    gsap.set(troncons, { drawSVG: '0% 100%', opacity: 1 });
    gsap.set(points, { opacity: 1, scale: 1, transformOrigin: 'center center' });
    if (marqueur) {
      gsap.set(marqueur, { opacity: 1, y: 0 });
    }
    if (etiquettes.length > 0) {
      gsap.set(etiquettes, { opacity: 1, y: 0 });
    }
    if (barreControles) {
      barreControles.hidden = true;
    }
  }

  /** Construit et lance la timeline DrawSVG de tracé de la route. */
  function lancerAnimation(avecScroll) {
    if (timeline) {
      timeline.kill();
      timeline = null;
    }
    if (barreControles) {
      barreControles.hidden = false;
    }
    majBoutonPause(boutonPause, false);

    gsap.set(troncons, { drawSVG: '0% 0%', opacity: 1 });
    gsap.set(points, { opacity: 0, scale: 0.6, transformOrigin: 'center center' });
    if (marqueur) {
      gsap.set(marqueur, { opacity: 0, y: -14 });
    }
    if (etiquettes.length > 0) {
      gsap.set(etiquettes, { opacity: 0, y: 6 });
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

    const tl = gsap.timeline(configTl);

    // 1. Les 5 tronçons de phase se dessinent en continu
    tl.to(troncons, {
      drawSVG: '0% 100%',
      duration: 0.42,
      stagger: 0.24,
      ease: 'power2.out'
    });

    // 2. Les 20 points de passage et 6 losanges s'allument le long de la route
    tl.to(
      points,
      {
        opacity: 1,
        scale: 1,
        duration: 0.24,
        stagger: 0.04,
        ease: 'back.out(1.6)'
      },
      0.18
    );

    // 3. Les 5 étiquettes reliées à leur tronçon apparaissent
    if (etiquettes.length > 0) {
      tl.to(
        etiquettes,
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.1,
          ease: 'power2.out'
        },
        0.35
      );
    }

    // 4. Le marqueur GPS se pose sur sa position
    if (marqueur) {
      tl.to(
        marqueur,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out'
        },
        '-=0.2'
      );
    }

    timeline = tl;
  }

  // Commandes icônes : pause/reprendre, rejouer, passer
  boutonPause?.addEventListener('click', () => {
    if (!timeline) {
      return;
    }
    if (timeline.paused()) {
      timeline.resume();
      majBoutonPause(boutonPause, false);
    } else {
      timeline.pause();
      majBoutonPause(boutonPause, true);
    }
  });

  boutonRejouer?.addEventListener('click', () => {
    if (estAnimationReduite()) {
      appliquerStatique();
      return;
    }
    lancerAnimation(false);
  });

  boutonPasser?.addEventListener('click', () => {
    appliquerStatique();
  });

  // Synchronisation avec prefers-reduced-motion et interrupteur global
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
      if (timeline) {
        timeline.kill();
      }
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangementAnimations);
    }
  };
}
