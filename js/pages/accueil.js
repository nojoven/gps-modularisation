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

import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=9.3';
import { monterRoute, surlignerEtapesRoute } from '../vues/route.js?v=9.3';
import {
  monterSectionsInnopia,
  monterAppelModularisation
} from '../vues/accueil-innopia.js?v=9.3';
import { initialiserAnimationsAccueil } from '../animations/accueil.js?v=9.3';
import { lireRoleChoisi, resumerRole } from '../logique/roles.js';

if (!redirectionEnCours) {
  const routeHero = document.getElementById('route-hero');

  initialiserMiseEnPage({ pageCourante: 'accueil' });
  monterRoute(routeHero, { variante: 'hero', animer: true });

  // Si un rôle a déjà été mémorisé, ses étapes s'allument sur la route du haut de page
  const synchroniserRoleHero = () => {
    const idRole = lireRoleChoisi();
    const resume = idRole ? resumerRole(idRole) : null;
    surlignerEtapesRoute(
      routeHero,
      resume ? resume.numerosPrincipaux : [],
      resume ? resume.role : null
    );
  };
  synchroniserRoleHero();
  window.addEventListener('gps:progression-effacee', synchroniserRoleHero);

  monterSectionsInnopia(document.getElementById('accueil-innopia'));
  monterAppelModularisation(document.getElementById('accueil-vers-modularisation'));
  initialiserAnimationsAccueil(document.getElementById('contenu-principal'));
}
