/**
 * ============================================================================
 *  ANIMATION GSAP — « DU MÊME PARCOURS POUR TOUS AU PARCOURS DE CHACUN »
 * ============================================================================
 *  Orchestre en cinq temps la transformation du parcours unique en trois
 *  parcours individualisés vers la même certification (`#comprendre-modularisation`) :
 *  déclenchement unique au défilement (`ScrollTrigger`, `once: true`),
 *  commandes Pause / Rejouer / Passer, clic sur chaque temps et repli statique
 *  si `prefers-reduced-motion` ou interrupteur global « Animations : réduites ».
 */

import { gsap } from '../../vendor/gsap/index.js';
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js';
import { PARCOURS_ADAPTE } from '../../donnees/page-modularisation.js';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=9.13';

gsap.registerPlugin(ScrollTrigger);

const ETATS_PAR_ID = Object.fromEntries(PARCOURS_ADAPTE.etats.map((e) => [e.id, e]));
const LIGNE_INITIALE = ['a-suivre', 'a-suivre', 'a-suivre', 'a-suivre', 'a-suivre', 'a-suivre'];

/** Scénario des cinq temps (3 apprenants × 6 modules M1 à M6). */
const SCENARIO_CINQ_TEMPS = Object.freeze([
  { reseau: false, certification: false, lignes: [LIGNE_INITIALE, LIGNE_INITIALE, LIGNE_INITIALE] },
  { reseau: true, certification: false, lignes: [LIGNE_INITIALE, LIGNE_INITIALE, LIGNE_INITIALE] },
  {
    reseau: true,
    certification: false,
    lignes: [
      ['acquis-constate', 'acquis-constate', 'a-renforcer', 'a-suivre', 'a-suivre', 'a-suivre'],
      ['a-suivre', 'a-renforcer', 'a-suivre', 'acquis-constate', 'a-suivre', 'a-renforcer'],
      ['acquis-constate', 'a-suivre', 'a-suivre', 'acquis-constate', 'acquis-constate', 'a-suivre']
    ]
  },
  {
    reseau: true,
    certification: false,
    lignes: [
      ['non-suivi', 'non-suivi', 'a-renforcer', 'a-suivre', 'a-suivre', 'a-suivre'],
      ['a-suivre', 'a-renforcer', 'a-suivre', 'non-suivi', 'a-suivre', 'a-renforcer'],
      ['non-suivi', 'a-suivre', 'a-suivre', 'non-suivi', 'non-suivi', 'a-suivre']
    ]
  },
  {
    reseau: true,
    certification: true,
    lignes: [
      ['non-suivi', 'non-suivi', 'a-renforcer', 'a-suivre', 'a-suivre', 'a-suivre'],
      ['acquis-constate', 'a-renforcer', 'a-suivre', 'non-suivi', 'a-suivre', 'a-renforcer'],
      ['non-suivi', 'a-suivre', 'a-suivre', 'non-suivi', 'non-suivi', 'a-suivre']
    ]
  }
]);

const DUREE_PAR_TEMPS = 2.3;

/**
 * Indique si le mode animations réduites est actif (interrupteur ou système).
 *
 * @returns {boolean} `true` si les animations sont réduites.
 */
function estAnimationReduite() {
  return (
    document.documentElement.classList.contains('animations-reduites') ||
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

/**
 * Met à jour l'état visuel et accessible du bouton Pause / Reprendre.
 *
 * @param {HTMLButtonElement|null} bouton Bouton de commande pause.
 * @param {boolean} enPause `true` si l'animation est en pause.
 */
function majBoutonPause(bouton, enPause) {
  if (!bouton) return;
  bouton.setAttribute('aria-pressed', String(enPause));
  bouton.innerHTML = `${pictogrammeSvg(enPause ? 'lecture' : 'pause', { taille: 16 })}<span>${enPause ? 'Reprendre' : 'Pause'}</span>`;
}

/**
 * Initialise l'animation en cinq temps de la scène `#comprendre-modularisation`.
 *
 * @param {ParentNode} [racine=document] Racine DOM contenant `[data-parcours-scene]`.
 * @returns {{detruire: () => void}} Contrôleur de nettoyage.
 */
export function initialiserAnimationParcours(racine = document) {
  const scene = racine.querySelector('[data-parcours-scene]');
  if (!scene) return { detruire() {} };

  const modules = Array.from(scene.querySelectorAll('[data-parcours-module]'));
  const boutonsTemps = Array.from(scene.querySelectorAll('[data-parcours-aller]'));
  const itemsTemps = Array.from(scene.querySelectorAll('[data-parcours-temps]'));
  const pucesCert = Array.from(scene.querySelectorAll('[data-parcours-cert]'));
  const indicateur = scene.querySelector('[data-parcours-indicateur]');
  const btnPause = scene.querySelector('[data-parcours-action="pause"]');
  const btnRejouer = scene.querySelector('[data-parcours-action="rejouer"]');
  const btnPasser = scene.querySelector('[data-parcours-action="passer"]');

  let timeline = null;
  let enPause = false;
  let terminee = false;
  let etapeCourante = -1;

  /** Applique l'un des cinq temps (0 à 4) à la matrice et à la liste synchronisée. */
  function appliquerTemps(index, animerTransition = false) {
    const borne = Math.max(0, Math.min(SCENARIO_CINQ_TEMPS.length - 1, index));
    const etatTemps = SCENARIO_CINQ_TEMPS[borne];
    const reduite = estAnimationReduite();
    const modulesModifies = [];

    scene.dataset.etapeActive = String(borne);
    scene.classList.toggle('parcours-reseau-actif', etatTemps.reseau);
    scene.classList.toggle('parcours-cert-active', etatTemps.certification);

    modules.forEach((el) => {
      const nouvelEtat = etatTemps.lignes[Number(el.dataset.apprenant)]?.[Number(el.dataset.module)] ?? 'a-suivre';
      if (el.dataset.etat !== nouvelEtat) {
        el.dataset.etat = nouvelEtat;
        const meta = ETATS_PAR_ID[nouvelEtat] ?? ETATS_PAR_ID['a-suivre'];
        const pictoZone = el.querySelector('[data-module-picto]');
        if (pictoZone) pictoZone.innerHTML = pictogrammeSvg(meta.picto, { taille: 15 });
        const srZone = el.querySelector('[data-module-etat-sr]');
        if (srZone) srZone.textContent = meta.libelle;
        modulesModifies.push(el);
      }
    });

    itemsTemps.forEach((item, idx) => {
      item.classList.toggle('est-actif', idx === borne);
      item.classList.toggle('est-passe', idx < borne);
    });
    boutonsTemps.forEach((btn, idx) => {
      btn.setAttribute('aria-current', idx === borne ? 'step' : 'false');
    });
    if (indicateur) {
      indicateur.textContent = `Temps ${borne + 1} sur ${SCENARIO_CINQ_TEMPS.length}`;
    }

    if (animerTransition && !reduite) {
      if (modulesModifies.length > 0) {
        gsap.fromTo(
          modulesModifies,
          { scale: 0.92, opacity: 0.72 },
          { scale: 1, opacity: 1, duration: 0.34, stagger: 0.03, ease: 'power2.out', overwrite: 'auto' }
        );
      }
      if (etatTemps.certification && etapeCourante !== borne && pucesCert.length > 0) {
        gsap.fromTo(
          pucesCert,
          { scale: 0.9, opacity: 0.75 },
          { scale: 1, opacity: 1, duration: 0.36, stagger: 0.07, ease: 'back.out(1.4)', overwrite: 'auto' }
        );
      }
    }
    etapeCourante = borne;
  }

  function nettoyerTimeline() {
    if (timeline) {
      timeline.kill();
      timeline = null;
    }
  }

  function afficherEtatFinal() {
    nettoyerTimeline();
    enPause = false;
    terminee = true;
    appliquerTemps(SCENARIO_CINQ_TEMPS.length - 1, false);
    majBoutonPause(btnPause, false);
    if (btnPause) btnPause.disabled = estAnimationReduite();
  }

  function lancerSequence(avecScrollTrigger) {
    nettoyerTimeline();
    enPause = false;
    terminee = false;
    if (btnPause) btnPause.disabled = false;
    majBoutonPause(btnPause, false);
    appliquerTemps(0, false);

    const config = avecScrollTrigger
      ? { scrollTrigger: { trigger: scene, start: 'top 78%', once: true } }
      : {};

    const tl = gsap.timeline({
      ...config,
      onComplete() {
        terminee = true;
        enPause = false;
        majBoutonPause(btnPause, false);
      }
    });

    for (let i = 1; i < SCENARIO_CINQ_TEMPS.length; i += 1) {
      tl.call(() => appliquerTemps(i, true), null, i * DUREE_PAR_TEMPS);
    }
    tl.to({}, { duration: 0.4 });
    timeline = tl;
  }

  btnPause?.addEventListener('click', () => {
    if (estAnimationReduite()) return;
    if (terminee || !timeline) {
      lancerSequence(false);
      return;
    }
    enPause = !enPause;
    if (enPause) timeline.pause();
    else timeline.resume();
    majBoutonPause(btnPause, enPause);
  });

  btnRejouer?.addEventListener('click', () => {
    if (estAnimationReduite()) {
      nettoyerTimeline();
      appliquerTemps(0, false);
      return;
    }
    lancerSequence(false);
  });

  btnPasser?.addEventListener('click', () => afficherEtatFinal());

  boutonsTemps.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cible = Number(btn.dataset.parcoursAller);
      if (timeline && !terminee) {
        timeline.pause();
        enPause = true;
        majBoutonPause(btnPause, true);
      }
      appliquerTemps(cible, !estAnimationReduite());
    });
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', () => afficherEtatFinal());

  const surChangementAnimations = (evenement) => {
    if (evenement.detail?.reduites) afficherEtatFinal();
    else lancerSequence(false);
  };
  window.addEventListener('gps:animations-changees', surChangementAnimations);

  if (estAnimationReduite()) afficherEtatFinal();
  else lancerSequence(true);

  return {
    detruire() {
      nettoyerTimeline();
      mm.revert();
      window.removeEventListener('gps:animations-changees', surChangementAnimations);
    }
  };
}
