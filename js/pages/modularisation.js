/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE « LA MODULARISATION » (modularisation.html)
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte dans l'ordre l'entrée et la Fiche de route, les quatre raisons,
 *  l'animation, « Nouvelle posture », « Votre mission », la route des cinq
 *  phases et les neuf rôles, le départ vers Cadrer et les animations.
 */

import { initialiserMiseEnPage, rejoindreAncre } from '../vues/mise-en-page.js?v=9.30';
import {
  monterEntreeModularisation,
  monterQuatreRaisons,
  monterVotreMission
} from '../vues/modularisation-sections.js?v=9.30';
import { aApproche } from '../vues/approche.js?v=9.30';

const navigation = initialiserMiseEnPage({ pageCourante: 'modularisation' });

monterEntreeModularisation(document.getElementById('modularisation-entree'));
monterQuatreRaisons(document.getElementById('modularisation-raisons'));
const [
  { monterSectionParcoursAdapte },
  { monterSectionCeQuiChange, monterDepartCadrer },
  { monterSectionRouteEtRole },
  { initialiserAnimationsAccueil }
] = await Promise.all([
  import('../vues/modularisation-parcours.js?v=9.30'),
  import('../vues/accueil-innopia.js?v=9.30'),
  import('../vues/accueil-roles.js?v=9.30'),
  import('../animations/accueil.js?v=9.30')
]);
monterSectionParcoursAdapte(document.getElementById('modularisation-parcours'));
monterSectionCeQuiChange(document.getElementById('modularisation-ce-qui-change'));
monterVotreMission(document.getElementById('modularisation-mission'));
monterSectionRouteEtRole(document.getElementById('modularisation-route-role'));
monterDepartCadrer(document.getElementById('modularisation-depart'));

const principal = document.getElementById('contenu-principal');
initialiserAnimationsAccueil(principal);

// Préparer les commandes à 600 px. La scène elle-même attend l'entrée à l'écran.
aApproche(principal.querySelector('[data-parcours-scene]'), async () => {
  const { initialiserAnimationParcours } = await import('../animations/modularisation-parcours.js?v=9.30');
  function activerParcours() {
    const detruire = initialiserAnimationParcours(principal);
    window.addEventListener('pagehide', detruire, { once: true });
  }
  activerParcours();
  window.addEventListener('pageshow', evenement => {
    if (evenement.persisted) activerParcours();
  });
});

rejoindreAncre(navigation);
