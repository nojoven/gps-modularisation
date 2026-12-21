/** Lecture sur demande. -1 = route, 0 = couloirs, 1 à 20 = étapes, 21 = arrivée. */
import { gsap } from '../../vendor/gsap/index.js';
import { TEXTES_COULOIRS as t } from '../../donnees/couloirs.js?v=9.34';
import { vueCouloirs } from '../vues/couloirs.js?v=9.34';

/** Initialise les commandes et renvoie le rappel de suivi du rôle. */
export function initialiserCouloirs(section) {
  const { tous, afficher, suivre, reception, positionsDossier } = vueCouloirs(section);
  const [avant, apres, lecture, passer] = tous('[data-commande]');
  const dossiers = tous('.couloir-dossier');
  const blocs = tous('[data-hauteur]');
  const grille = section.querySelector('.couloir-grille');
  const axe = section.querySelector('.couloir-axe');
  const systeme = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduit = () => systeme.matches || document.documentElement.classList.contains('animations-reduites');
  let etat = -1;
  let lectureActive = false;
  let sequence;

  function commandes(active) {
    lectureActive = active;
    lecture.textContent = active ? t.pause : t.lecture;
    avant.disabled = etat === -1;
    apres.disabled = etat === 21;
  }

  function placer(n, duree, attente) {
    const range = n >= 0;
    sequence.to(grille, { autoAlpha: +range, duration: duree }, 0)
      .to(axe, { autoAlpha: +!range, duration: duree }, 0)
      .to(blocs, {
        y: (_, b) => range ? +b.dataset.hauteur : 63,
        autoAlpha: (_, b) => range || !b.previousElementSibling ? 1 : 0,
        duration: duree, ease: 'power2.inOut'
      }, 0);
    const points = positionsDossier(n);
    dossiers.forEach((d,i) => {
      // Les deux copies voyagent ensemble avant de se séparer à l'étape partagée.
      const point = points[i] ?? points[0] ?? positionsDossier(1)[0];
      sequence.to(d, { ...point, autoAlpha: +!!points[i], duration: duree }, attente);
    });
  }

  function afficherEtat(n, animer = false, attente = 0) {
    sequence?.kill();
    etat = n;
    reception(0);
    afficher(n);
    commandes(lectureActive && n < 21);
    sequence = gsap.timeline({ paused: true });
    const duree = animer && !reduit() ? (n === 0 ? 0.9 : 0.45) : 0;
    if (attente) {
      reception(n - 1);
      sequence.call(() => reception(0), [], attente);
    }
    placer(n, duree, attente);
    if (n === 21) sequence.call(() => reception(20), [], attente + duree);
    if (lectureActive) {
      const fin = duree + (n > 0 ? 5.2 : 3);
      if (n > 0) sequence.call(() => reception(n), [], fin);
      sequence.call(() => afficherEtat(n + 1, true), [], fin + (n > 0 ? 0.75 : 0));
    }
    if (!duree) sequence.time(0, false);
    sequence.play();
  }

  function manuel(n) {
    commandes(false);
    afficherEtat(n);
  }

  // Au clic, laisser le temps de voir les destinataires avant le déplacement.
  function avancer() {
    if (reduit() || etat < 1) {
      manuel(etat + 1);
      return;
    }
    commandes(false);
    afficherEtat(etat + 1, true, 0.45);
  }

  lecture.addEventListener('click', () => {
    if (lectureActive) {
      sequence.pause();
      commandes(false);
    } else {
      commandes(true);
      if (etat === 21) afficherEtat(-1);
      else if (sequence.paused()) sequence.resume();
      else afficherEtat(etat);
    }
  });
  avant.addEventListener('click', () => manuel(etat - 1));
  apres.addEventListener('click', avancer);
  passer.addEventListener('click', () => manuel(1));

  function preference() {
    if (reduit()) manuel(1);
  }
  systeme.addEventListener('change', preference);
  window.addEventListener('gps:animations-changees', preference);
  manuel(reduit() ? 1 : -1);
  return suivre;
}
