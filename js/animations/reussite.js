/**
 * ============================================================================
 *  ANIMATION DE MINI-ROUTE ET DE RÉUSSITE DU QUIZ — GPS INNOPIA
 * ============================================================================
 *  Pilote l'avancement du marqueur GPS sur la mini-route du quiz (construite
 *  par `reussite-svg.js`) et la célébration de réussite via GSAP (franchissement
 *  de l'arrivée, tracé des cinq tronçons, confettis aux couleurs des phases et du GPS).
 *  Version statique si animations réduites.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=9.30';
import { construireMiniRouteSvg } from './reussite-svg.js?v=9.30';

/**
 * Détermine si les animations doivent être réduites (interrupteur global
 * du site ou préférence système `prefers-reduced-motion`).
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
 * Crée la mini-route SVG du quiz et son contrôleur d'animation GSAP.
 *
 * @param {HTMLElement} conteneur Élément DOM accueillant la mini-route.
 * @param {{totalEtapes: number, phaseNumero?: number|null}} options Nombre de points de passage (= questions).
 * @returns {{
 *   avancer: (bonnes: number) => void,
 *   celebrerReussite: () => void,
 *   reinitialiser: () => void,
 *   detruire: () => void
 * }} Contrôleur de la mini-route.
 */
export function creerControleurRouteQuiz(conteneur, { totalEtapes, phaseNumero }) {
  const nb = Math.max(1, Number(totalEtapes) || 1);
  const { debutX, finX, arriveeX, html } = construireMiniRouteSvg(nb, phaseNumero);

  conteneur.innerHTML = html;

  const vehicule = conteneur.querySelector('.route-vehicule');
  const troncons = conteneur.querySelectorAll('.route-troncon');
  const cerclesJalons = conteneur.querySelectorAll('.route-jalon');
  const numeros = conteneur.querySelectorAll('.quiz-numeros span');
  const confettis = conteneur.querySelectorAll('.confetti-role');
  const barreControles = conteneur.querySelector('.quiz-route-controles');
  const boutonPause = conteneur.querySelector('[data-action="pause-animation"]');
  const boutonPasser = conteneur.querySelector('[data-action="passer-animation"]');

  let timelineReussite = null;
  let enReussite = false;
  let bonnesCourantes = 0;

  /** Calcule le décalage horizontal en pixels SVG depuis la position de départ. */
  function decalagePour(bonnes) {
    const ratio = Math.max(0, Math.min(1, bonnes / nb));
    return (finX - debutX) * ratio;
  }

  /** Met à jour l'état visuel des points de passage atteints. */
  function mettreAJourJalons(bonnes) {
    cerclesJalons.forEach((groupe) => {
      const idx = Number(groupe.getAttribute('data-jalon'));
      const cercle = groupe.querySelector('circle');
      const texte = groupe.querySelector('text');
      const atteint = idx <= bonnes;
      numeros[idx - 1].classList.toggle('est-atteint', atteint);
      if (cercle) {
        cercle.setAttribute('fill', atteint ? 'var(--couleur-indigo)' : 'var(--fond-phase, white)');
        cercle.setAttribute('stroke', atteint ? 'var(--couleur-indigo-fonce)' : 'var(--texte-phase, currentColor)');
      }
      if (texte) {
        texte.setAttribute('fill', atteint ? '#FFFFFF' : 'var(--texte-phase, currentColor)');
      }
    });
  }

  function majBoutonLecture(enLecture) {
    if (!boutonPause) return;
    const libelle = enLecture ? "Mettre en pause l'animation" : "Lancer l'animation";
    boutonPause.setAttribute('aria-label', libelle);
    boutonPause.setAttribute('title', libelle);
    boutonPause.setAttribute('data-infobulle', enLecture ? 'Mettre en pause' : 'Lancer');
    boutonPause.innerHTML = pictogrammeSvg(enLecture ? 'pause' : 'lecture', { taille: 15 });
  }

  /** Applique l'état statique final d'arrivée (mode animations réduites). */
  function appliquerArriveeStatique() {
    if (timelineReussite) {
      timelineReussite.kill();
      timelineReussite = null;
    }
    gsap.killTweensOf(vehicule);
    gsap.set(vehicule, { x: arriveeX - debutX });
    gsap.set(troncons, { opacity: 1, scaleX: 1 });
    gsap.set(confettis, { opacity: 0, y: 0 });
    mettreAJourJalons(nb);
    majBoutonLecture(false);
  }

  /** Lance la célébration animée GSAP (franchissement, illumination, confettis). */
  function jouerCelebrationAnimee() {
    if (timelineReussite) {
      timelineReussite.kill();
    }
    majBoutonLecture(true);
    gsap.killTweensOf(vehicule);
    gsap.set(vehicule, { x: decalagePour(bonnesCourantes) });
    gsap.set(troncons, { opacity: 0, scaleX: 0, transformOrigin: 'left center' });
    gsap.set(confettis, { opacity: 0, y: 0, rotation: 0 });

    const tl = gsap.timeline({ onComplete: () => majBoutonLecture(false) });
    tl.to(vehicule, {
      x: arriveeX - debutX,
      duration: 0.8,
      ease: 'power2.out'
    });
    tl.to(
      troncons,
      {
        scaleX: 1,
        opacity: 1,
        duration: 0.35,
        stagger: 0.1,
        ease: 'power1.out'
      },
      '-=0.35'
    );
    tl.to(
      confettis,
      {
        opacity: 1,
        y: 132,
        rotation: (i) => (i % 2 === 0 ? 220 : -220),
        duration: 1.6,
        stagger: { amount: 0.65, from: 'random' },
        ease: 'power1.in'
      },
      '-=0.25'
    );
    tl.to(
      confettis,
      {
        opacity: 0,
        duration: 0.35
      },
      '-=0.35'
    );

    timelineReussite = tl;
  }

  function avancer(bonnes) {
    bonnesCourantes = bonnes;
    mettreAJourJalons(bonnes);
    const dx = decalagePour(bonnes);
    if (estAnimationReduite()) {
      gsap.set(vehicule, { x: dx });
    } else {
      gsap.to(vehicule, {
        x: dx,
        duration: 0.45,
        ease: 'power2.out'
      });
    }
  }

  function celebrerReussite() {
    enReussite = true;
    if (barreControles) barreControles.hidden = false;
    if (estAnimationReduite()) {
      appliquerArriveeStatique();
      return;
    }
    jouerCelebrationAnimee();
  }

  function reinitialiser() {
    enReussite = false;
    bonnesCourantes = 0;
    if (timelineReussite) {
      timelineReussite.kill();
      timelineReussite = null;
    }
    gsap.set(vehicule, { x: 0 });
    gsap.set(troncons, { opacity: 0.22, scaleX: 1 });
    gsap.set(confettis, { opacity: 0, y: 0, rotation: 0 });
    mettreAJourJalons(0);
    if (barreControles) {
      barreControles.hidden = true;
    }
  }

  boutonPause?.addEventListener('click', () => {
    if (estAnimationReduite()) {
      appliquerArriveeStatique();
    } else if (!timelineReussite || timelineReussite.progress() === 1) {
      jouerCelebrationAnimee();
    } else if (timelineReussite.paused()) {
      timelineReussite.resume();
      majBoutonLecture(true);
    } else {
      timelineReussite.pause();
      majBoutonLecture(false);
    }
  });

  boutonPasser?.addEventListener('click', () => {
    appliquerArriveeStatique();
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', () => {
    if (enReussite) {
      appliquerArriveeStatique();
    } else {
      gsap.set(vehicule, { x: decalagePour(bonnesCourantes) });
    }
  });

  const surChangementAnimations = (evenement) => {
    if (evenement.detail?.reduites) {
      if (enReussite) {
        appliquerArriveeStatique();
      } else {
        gsap.set(vehicule, { x: decalagePour(bonnesCourantes) });
      }
    } else if (enReussite) {
      jouerCelebrationAnimee();
    }
  };
  window.addEventListener('gps:animations-changees', surChangementAnimations);

  return {
    avancer,
    celebrerReussite,
    reinitialiser,
    detruire() {
      if (timelineReussite) {
        timelineReussite.kill();
      }
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangementAnimations);
    }
  };
}
