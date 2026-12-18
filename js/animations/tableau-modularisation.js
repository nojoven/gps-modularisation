/** Lecture manuelle ou continue de la pile du dossier MOD. */
import { gsap } from '../../vendor/gsap/index.js';
import { TEXTES_MOD as t } from '../../donnees/tableau-modularisation.js?v=9.24';
import { vueTableau } from '../vues/tableau-modularisation.js?v=9.24';

/** Renvoie au gabarit le rappel de suivi du rôle. */
export function initialiserTableau(hote) {
  const { afficher, suivre, plans, lignes, resultat, fin, colonnes, boutons } = vueTableau(hote);
  const [avant, apres, lecture, passer] = boutons;
  const systeme = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduit = () => systeme.matches || document.documentElement.classList.contains('animations-reduites');
  const rangees = [...resultat.querySelectorAll('tbody tr')];
  let rang = -1; // -1 fermé, 0 ouvert, puis une intervention par colonne et enfin la grille.
  let dernier = 0;
  let mouvement;
  let attente;
  let joue = false;
  // Réduire chaque feuille autour de son centre pour la garder dans le cadre.
  gsap.set(plans, { transformOrigin: '50% 50%' });

  function commandes() {
    avant.disabled = rang === -1;
    apres.disabled = passer.disabled = rang === fin;
    lecture.disabled = reduit();
    lecture.textContent = joue ? t.pause : t.lecture;
  }

  function montrer(cible, animer) {
    mouvement?.progress(1).kill();
    const ouvert = cible >= 0 && cible < fin;
    const sommets = cible === fin && animer ? lignes.map(l => l.getBoundingClientRect().top) : [];
    const ouverture = rang === -1 && ouvert;
    rang = cible;
    if (rang < fin) dernier = Math.max(0, rang);
    const touchees = afficher(rang, colonnes[dernier - 1]?.numero);
    mouvement = gsap.timeline();
    if (rang !== fin) {
      mouvement.to(plans, {
        x: ouvert ? 74 : 550, y: i => ouvert ? 20 + i * 46 : 150 + i * 17,
        scaleX: ouvert ? 0.27 : 1, scaleY: ouvert ? 0.17 : 1,
        duration: animer && (ouverture || !ouvert) ? 0.65 : 0
      });
      const cibles = ouverture ? lignes : touchees;
      if (animer && cibles.length) {
        mouvement.fromTo(cibles, { opacity: 0.35, x: -12 },
          { opacity: 1, x: 0, duration: 0.35, stagger: 0.03 }, ouverture ? 0.4 : 0);
      }
    } else if (animer) {
      const grille = rangees[0].offsetWidth > 0;
      const arrivee = grille ? rangees : [...resultat.querySelectorAll('article')];
      const decalages = arrivee.map((el,i) => grille ? sommets[i] - el.getBoundingClientRect().top : 12);
      mouvement.fromTo(arrivee, { y: i => decalages[i], scaleX: 0.86, opacity: 0.25 },
        { y: 0, scaleX: 1, opacity: 1, duration: 0.5, stagger: 0.04 });
    }
    commandes();
  }

  function programmer() {
    if (rang === fin) {
      joue = false;
      attente = null;
      commandes();
      return;
    }
    attente = gsap.delayedCall(rang < 0 ? 6.5 : rang === 0 ? 2 : 5, () => {
      montrer(rang + 1, true);
      programmer();
    });
  }

  function manuel(cible, animer = true) {
    attente?.kill();
    attente = null;
    joue = false;
    montrer(cible, animer && !reduit());
  }

  lecture.addEventListener('click', () => {
    joue = !joue;
    if (attente) {
      mouvement.paused(!joue);
      attente.paused(!joue);
    } else {
      if (rang === fin) montrer(-1, false);
      programmer();
    }
    commandes();
  });
  avant.addEventListener('click', () => manuel(rang === fin ? dernier || fin - 1 : rang - 1));
  apres.addEventListener('click', () => manuel(rang + 1));
  passer.addEventListener('click', () => manuel(fin, false));
  function preference() {
    if (reduit()) manuel(fin, false);
    else commandes();
  }
  systeme.addEventListener('change', preference);
  window.addEventListener('gps:animations-changees', preference);
  manuel(reduit() ? fin : -1, false);
  return suivre;
}
