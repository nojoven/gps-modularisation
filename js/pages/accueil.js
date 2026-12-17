/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE D'ACCUEIL (index.html) — GPS INNOPIA
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  redirige immédiatement toute ancre déplacée vers `modularisation.html`
 *  avant tout montage DOM, puis monte l'en-tête/pied communs, la route animée
 *  du haut de page, les sections INNOPIA, l'appel vers La modularisation et
 *  les animations uniques au défilement.
 */

const ANCRES_DEPLACEES = new Set([
  '#comprendre-modularisation',
  '#route-et-role',
  '#ce-qui-change',
  '#ou-suis-je'
]);

// Redirection immédiate avant montage pour éviter tout affichage flash de l'accueil
const redirigerSiAncreDeplacee = () => {
  const ancre = window.location.hash;
  if (ANCRES_DEPLACEES.has(ancre)) {
    window.location.replace(`modularisation.html${ancre}`);
    return true;
  }
  return false;
};

const redirectionEnCours = redirigerSiAncreDeplacee();
window.addEventListener('hashchange', redirigerSiAncreDeplacee);

import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=9.14';
import { monterRoute } from '../vues/route.js?v=9.14';
import {
  monterSectionsInnopia,
  monterAppelModularisation
} from '../vues/accueil-innopia.js?v=9.14';
import { initialiserAnimationsAccueil } from '../animations/accueil.js?v=9.14';
import { monterScene3D } from '../animations/scene-3d.js?v=9.14';
import { construireRoute3D, actualiserRoute3D } from '../animations/route-3d.js?v=9.14';

if (!redirectionEnCours) {
  const routeHero = document.getElementById('route-hero');

  initialiserMiseEnPage({ pageCourante: 'accueil' });
  const afficherRouteSvg = () => monterRoute(routeHero, { variante: 'hero', animer: true });
  let animationSvg = afficherRouteSvg();

  monterSectionsInnopia(document.getElementById('accueil-innopia'));
  monterAppelModularisation(document.getElementById('accueil-vers-modularisation'));
  initialiserAnimationsAccueil(document.getElementById('contenu-principal'));

  function proposerSurvol() {
    monterScene3D(routeHero, {
      construire: construireRoute3D,
      actualiser: actualiserRoute3D,
      basculer(active) {
        if (active) {
          animationSvg.detruire();
          animationSvg = null;
          routeHero.querySelector('.route-hero-zone').inert = true;
        } else {
          animationSvg = afficherRouteSvg();
        }
      }
    });
  }
  // Laisser le texte terminer son apparition avant de solliciter WebGL.
  const apparitions = document.querySelector('.hero-texte').getAnimations();
  await Promise.allSettled(apparitions.map((animation) => animation.finished));
  proposerSurvol();
  window.addEventListener('pageshow', (evenement) => {
    if (evenement.persisted) {
      if (!animationSvg) animationSvg = afficherRouteSvg();
      proposerSurvol();
    }
  });
}
