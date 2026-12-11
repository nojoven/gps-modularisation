/**
 * ============================================================================
 *  ANIMATION DE MINI-ROUTE ET DE RÉUSSITE DU QUIZ — GPS INNOPIA
 * ============================================================================
 *  Affiche une mini-route SVG dont le marqueur avance à chaque bonne réponse.
 *  En cas de réussite (≥ 80 %), le véhicule franchit la ligne d'arrivée, la
 *  route s'illumine aux couleurs des cinq phases et des confettis aux couleurs
 *  des neuf rôles retombent via GSAP. Version statique si animations réduites.
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ROLES } from '../../donnees/processus.js';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=8.4';

/** Les cinq couleurs de phase utilisées pour illuminer la route à l'arrivée. */
const COULEURS_PHASES = [
  'var(--phase-1, #4F46E5)',
  'var(--phase-2, #0D9488)',
  'var(--phase-3, #0284C7)',
  'var(--phase-4, #9333EA)',
  'var(--phase-5, #16A34A)'
];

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
 * @param {{totalEtapes: number}} options Nombre de points de passage (= questions).
 * @returns {{
 *   avancer: (bonnes: number) => void,
 *   celebrerReussite: () => void,
 *   reinitialiser: () => void,
 *   detruire: () => void
 * }} Contrôleur de la mini-route.
 */
export function creerControleurRouteQuiz(conteneur, { totalEtapes }) {
  const nb = Math.max(1, Number(totalEtapes) || 1);
  const debutX = 48;
  const finX = 524;
  const arriveeX = 560;
  const routeY = 76;
  const largeurTroncon = (finX - debutX) / 5;

  // Tronçons colorés aux teintes des cinq phases (éteints au départ)
  const tronconsHtml = COULEURS_PHASES.map((couleur, index) => {
    const x1 = debutX + index * largeurTroncon;
    const x2 = x1 + largeurTroncon;
    return `<line class="route-troncon" data-phase="${index + 1}" x1="${x1}" y1="${routeY}" x2="${x2}" y2="${routeY}" stroke="${couleur}" stroke-width="8" stroke-linecap="round" opacity="0.22" />`;
  }).join('');

  // Points de passage (un par question)
  const jalons = [];
  for (let i = 1; i <= nb; i += 1) {
    const x = debutX + ((finX - debutX) * i) / nb;
    jalons.push({ index: i, x });
  }
  const jalonsHtml = jalons
    .map(
      (jalon) => `
      <g class="route-jalon" data-jalon="${jalon.index}">
        <circle cx="${jalon.x}" cy="${routeY}" r="9" fill="#FFFFFF" stroke="#C7C7DA" stroke-width="2.5" />
        <text x="${jalon.x}" y="${routeY + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#626274">${jalon.index}</text>
      </g>`
    )
    .join('');

  // Confettis aux couleurs officielles des 9 rôles du logigramme
  const confettisHtml = Array.from({ length: 27 }, (_, idx) => {
    const role = ROLES[idx % ROLES.length];
    const x = 60 + ((idx * 19) % 480);
    const taille = 7 + (idx % 4) * 2;
    return `<rect class="confetti-role" x="${x}" y="-14" width="${taille}" height="${Math.round(taille * 0.65)}" rx="2" fill="${role.couleur}" stroke="#191929" stroke-opacity="0.2" stroke-width="0.6" opacity="0" />`;
  }).join('');

  conteneur.innerHTML = `
    <div class="quiz-route-boite">
      <svg class="quiz-route-svg" viewBox="0 0 600 120" role="img" aria-label="Progression sur la mini-route du quiz">
        <!-- Route de base -->
        <line x1="${debutX}" y1="${routeY}" x2="${arriveeX}" y2="${routeY}" stroke="#E2E2EE" stroke-width="10" stroke-linecap="round" />
        <g class="route-troncons">${tronconsHtml}</g>

        <!-- Drapeau d'arrivée -->
        <g class="route-arrivee" transform="translate(${arriveeX}, ${routeY})">
          <line x1="0" y1="-26" x2="0" y2="14" stroke="#191929" stroke-width="2.5" stroke-linecap="round" />
          <path d="M0 -26 L22 -19 L0 -12 Z" fill="var(--phase-5, #16A34A)" />
          <circle cx="0" cy="0" r="6" fill="#191929" />
        </g>

        <!-- Points de passage -->
        <g class="route-jalons">${jalonsHtml}</g>

        <!-- Véhicule / marqueur GPS -->
        <g class="route-vehicule" transform="translate(${debutX}, ${routeY - 26})">
          <rect x="-15" y="-6" width="30" height="16" rx="6" fill="#4F46E5" />
          <rect x="-8" y="-12" width="16" height="8" rx="3" fill="#3730A3" />
          <circle cx="-8" cy="11" r="4" fill="#191929" />
          <circle cx="8" cy="11" r="4" fill="#191929" />
          <circle cx="9" cy="1" r="2.2" fill="#FFFFFF" />
        </g>

        <!-- Confettis aux couleurs des rôles -->
        <g class="route-confettis" aria-hidden="true">${confettisHtml}</g>
      </svg>

      <div class="controles-animation quiz-route-controles" role="group" aria-label="Commandes de l'animation de réussite" hidden>
        <button
          type="button"
          class="bouton-icone bouton-icone-discret"
          data-action="pause-animation"
          aria-label="Mettre en pause l'animation"
          title="Mettre en pause l'animation"
          data-infobulle="Mettre en pause"
        >
          ${pictogrammeSvg('pause', { taille: 15 })}
        </button>
        <button
          type="button"
          class="bouton-icone bouton-icone-discret"
          data-action="rejouer-animation"
          aria-label="Rejouer l'animation"
          title="Rejouer l'animation"
          data-infobulle="Rejouer"
        >
          ${pictogrammeSvg('rejouer', { taille: 15 })}
        </button>
        <button
          type="button"
          class="bouton-icone bouton-icone-discret"
          data-action="passer-animation"
          aria-label="Passer l'animation"
          title="Passer l'animation"
          data-infobulle="Passer"
        >
          ${pictogrammeSvg('passer', { taille: 15 })}
        </button>
      </div>
    </div>
  `;

  const vehicule = conteneur.querySelector('.route-vehicule');
  const troncons = conteneur.querySelectorAll('.route-troncon');
  const cerclesJalons = conteneur.querySelectorAll('.route-jalon');
  const confettis = conteneur.querySelectorAll('.confetti-role');
  const barreControles = conteneur.querySelector('.quiz-route-controles');
  const boutonPause = conteneur.querySelector('[data-action="pause-animation"]');
  const boutonRejouer = conteneur.querySelector('[data-action="rejouer-animation"]');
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
      if (cercle) {
        cercle.setAttribute('fill', atteint ? '#4F46E5' : '#FFFFFF');
        cercle.setAttribute('stroke', atteint ? '#3730A3' : '#C7C7DA');
      }
      if (texte) {
        texte.setAttribute('fill', atteint ? '#FFFFFF' : '#626274');
      }
    });
  }

  /** Applique l'état statique final d'arrivée (mode animations réduites). */
  function appliquerArriveeStatique() {
    if (timelineReussite) {
      timelineReussite.kill();
      timelineReussite = null;
    }
    gsap.set(vehicule, { x: arriveeX - debutX });
    gsap.set(troncons, { opacity: 1 });
    gsap.set(confettis, { opacity: 0, y: 0 });
    mettreAJourJalons(nb);
    if (barreControles) {
      barreControles.hidden = true;
    }
  }

  /** Lance la célébration animée GSAP (franchissement, illumination, confettis). */
  function jouerCelebrationAnimee() {
    if (timelineReussite) {
      timelineReussite.kill();
    }
    if (barreControles) {
      barreControles.hidden = false;
    }
    if (boutonPause) {
      boutonPause.setAttribute('aria-label', "Mettre en pause l'animation");
      boutonPause.setAttribute('title', "Mettre en pause l'animation");
      boutonPause.setAttribute('data-infobulle', 'Mettre en pause');
      boutonPause.innerHTML = pictogrammeSvg('pause', { taille: 15 });
    }

    gsap.set(troncons, { opacity: 0.25 });
    gsap.set(confettis, { opacity: 0, y: 0, rotation: 0 });

    const tl = gsap.timeline();
    // 1. Le véhicule franchit la ligne d'arrivée
    tl.to(vehicule, {
      x: arriveeX - debutX,
      duration: 0.8,
      ease: 'power2.out'
    });
    // 2. La route s'illumine aux couleurs des cinq phases
    tl.to(
      troncons,
      {
        opacity: 1,
        duration: 0.35,
        stagger: 0.1,
        ease: 'power1.out'
      },
      '-=0.35'
    );
    // 3. Les confettis aux couleurs des rôles retombent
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
    gsap.set(troncons, { opacity: 0.22 });
    gsap.set(confettis, { opacity: 0, y: 0, rotation: 0 });
    mettreAJourJalons(0);
    if (barreControles) {
      barreControles.hidden = true;
    }
  }

  boutonPause?.addEventListener('click', () => {
    if (!timelineReussite) {
      return;
    }
    if (timelineReussite.paused()) {
      timelineReussite.resume();
      boutonPause.setAttribute('aria-label', "Mettre en pause l'animation");
      boutonPause.setAttribute('title', "Mettre en pause l'animation");
      boutonPause.setAttribute('data-infobulle', 'Mettre en pause');
      boutonPause.innerHTML = pictogrammeSvg('pause', { taille: 15 });
    } else {
      timelineReussite.pause();
      boutonPause.setAttribute('aria-label', "Reprendre l'animation");
      boutonPause.setAttribute('title', "Reprendre l'animation");
      boutonPause.setAttribute('data-infobulle', 'Reprendre');
      boutonPause.innerHTML = pictogrammeSvg('lecture', { taille: 15 });
    }
  });

  boutonRejouer?.addEventListener('click', () => {
    if (estAnimationReduite()) {
      appliquerArriveeStatique();
      return;
    }
    jouerCelebrationAnimee();
  });

  boutonPasser?.addEventListener('click', () => {
    appliquerArriveeStatique();
  });

  // Synchronisation avec l'interrupteur global « Réduire les animations » et gsap.matchMedia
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
