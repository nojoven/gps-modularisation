/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE « LA MODULARISATION » (modularisation.html)
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte dans l'ordre l'entrée et la Fiche de route, les quatre raisons,
 *  l'animation, « Nouvelle posture », « Votre mission », la route des cinq
 *  phases et les neuf rôles, le départ vers Cadrer et les animations.
 */

import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=9.24';
import {
  monterEntreeModularisation,
  monterQuatreRaisons,
  monterVotreMission
} from '../vues/modularisation-sections.js?v=9.24';
import { monterSectionParcoursAdapte } from '../vues/modularisation-parcours.js?v=9.24';
import {
  monterSectionCeQuiChange,
  monterDepartCadrer
} from '../vues/accueil-innopia.js?v=9.24';
import { monterSectionRouteEtRole } from '../vues/accueil-roles.js?v=9.24';
import { initialiserAnimationsAccueil } from '../animations/accueil.js?v=9.24';
import { initialiserAnimationParcours } from '../animations/modularisation-parcours.js?v=9.24';

initialiserMiseEnPage({ pageCourante: 'modularisation' });

monterEntreeModularisation(document.getElementById('modularisation-entree'));
monterQuatreRaisons(document.getElementById('modularisation-raisons'));
monterSectionParcoursAdapte(document.getElementById('modularisation-parcours'));
monterSectionCeQuiChange(document.getElementById('modularisation-ce-qui-change'));
monterVotreMission(document.getElementById('modularisation-mission'));
monterSectionRouteEtRole(document.getElementById('modularisation-route-role'));
monterDepartCadrer(document.getElementById('modularisation-depart'));

const principal = document.getElementById('contenu-principal');
initialiserAnimationsAccueil(principal);
// Réinstaller les observateurs lors du retour depuis le cache de navigation.
function activerParcours() {
  const detruire = initialiserAnimationParcours(principal);
  window.addEventListener('pagehide', detruire, { once: true });
}
activerParcours();
window.addEventListener('pageshow', evenement => {
  if (evenement.persisted) activerParcours();
});
