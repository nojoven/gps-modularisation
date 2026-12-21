/** Route explicative. Le tracé, les étiquettes et les étapes sont lisibles au repos. */
import { actualiserBoutonLectureRoute } from '../vues/bouton-lecture-route.js?v=9.33';

/**
 * Installe la lecture, pause et reprise des tronçons puis du trajet du marqueur.
 * @param {Element} conteneur Route de l'accueil ou d'une phase.
 * @param {number|null} fin Fraction de la route à parcourir sur une page de phase.
 */
export function animerRouteSvg(conteneur, fin = null) {
  const phase = fin !== null;
  const chemin = conteneur.querySelector(phase ? '.route-entree-chemin-global' : '.route-chemin-global');
  const marqueur = conteneur.querySelector(phase ? '.route-entree-marqueur' : '.route-marqueur-gps');
  const troncons = conteneur.querySelectorAll(phase ? '.route-entree-troncon' : '.route-troncon-chemin');
  const bouton = conteneur.querySelector('[data-action="pause-route"]');
  const systeme = matchMedia('(prefers-reduced-motion: reduce)');
  const reduit = () => systeme.matches || document.documentElement.classList.contains('animations-reduites');
  const animations = [];
  let enPause = true;

  function arreter() {
    animations.splice(0).forEach(animation => animation.cancel());
    enPause = true;
    actualiserBoutonLectureRoute(bouton, true);
    bouton.hidden = reduit();
  }

  function lancer() {
    // Allumage progressif des cinq tronçons, puis des repères et étiquettes.
    function allumer(elements, delai, intervalle, duree) {
      elements.forEach((element, index) => {
        animations.push(element.animate([{ opacity: 0.1 }, {}], {
          duration: duree, delay: delai + intervalle * index, fill: 'backwards', easing: 'ease-out'
        }));
      });
    }
    allumer(troncons, 0, phase ? 140 : 200, phase ? 350 : 400);
    if (!phase) {
      allumer(conteneur.querySelectorAll('.route-point-etape'), 160, 35, 220);
      allumer(conteneur.querySelectorAll('.route-etiquette-hero'), 320, 90, 300);
    }

    // Échantillonner une fois le chemin SVG. Seuls transform et opacity varient.
    // La pointe du pictogramme se situe 4 unités au-dessus de son origine.
    const longueur = chemin.getTotalLength() * (fin ?? 1);
    const duree = phase ? Math.max(750, fin * 2100) : 10100;
    const trajet = Array.from({ length: 121 }, (_, i) => {
      const t = i / 120;
      const { x, y } = chemin.getPointAtLength(longueur * (1 - Math.cos(t * Math.PI)) / 2);
      return { transform: `translate(${x}px, ${y + 4}px)`, offset: phase ? t : t * 4800 / duree, opacity: 1 };
    });
    if (!phase) {
      trajet.push({ ...trajet.at(-1), offset: 6600 / duree },
        { ...trajet.at(-1), offset: 7050 / duree, opacity: 0 },
        { ...trajet[0], offset: 7050 / duree, opacity: 0 },
        { ...trajet[0], offset: 7500 / duree }, { ...trajet[0], offset: 1 });
    }
    const course = marqueur.animate(trajet, {
      delay: phase ? 350 : 1400, duration: duree, iterations: phase ? 1 : Infinity, fill: 'backwards'
    });
    animations.push(course);
    if (phase) course.onfinish = arreter;
  }

  function basculer() {
    if (reduit()) return;
    if (!animations.length) lancer();
    enPause = !enPause;
    animations.forEach(animation => {
      if (animation.playState !== 'finished') enPause ? animation.pause() : animation.play();
    });
    actualiserBoutonLectureRoute(bouton, enPause);
  }

  arreter();
  bouton.addEventListener('click', basculer);
  systeme.addEventListener('change', arreter);
  window.addEventListener('gps:animations-changees', arreter);
  return {
    detruire() {
      arreter();
      bouton.removeEventListener('click', basculer);
      systeme.removeEventListener('change', arreter);
      window.removeEventListener('gps:animations-changees', arreter);
    }
  };
}
