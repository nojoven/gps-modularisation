/** Position du marqueur au repos et à la fin de la lecture sur une phase. */
import { animerRouteSvg } from './route.js?v=9.29';

/** Affiche directement la position finale et branche la lecture à la demande. */
export function placerMarqueur(racine, numero) {
  const cadre = racine.querySelector('.route-entree-cadre');
  const chemin = cadre.querySelector('.route-entree-chemin-global');
  const marqueur = cadre.querySelector('.route-entree-marqueur');
  const fin = [0.06, 0.28, 0.52, 0.72, 0.92][numero - 1];
  const { x, y } = chemin.getPointAtLength(chemin.getTotalLength() * fin);
  marqueur.setAttribute('transform', `translate(${x}, ${y + 4})`);
  animerRouteSvg(cadre, fin);
}
