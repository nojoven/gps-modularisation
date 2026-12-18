/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE « VUE D'ENSEMBLE » (vue-ensemble.html)
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte l'habillage commun (en-tête, fil d'Ariane, pied, sommaire, boutons
 *  haut/bas), le contenu de la page Vue d'ensemble et ses animations uniques.
 */

import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=9.16';
import { monterSuiviRole } from '../vues/suivi-role.js?v=9.16';
import { monterPageVueEnsemble, actualiserRoleVueEnsemble } from '../vues/vue-ensemble.js?v=9.16';
import { initialiserAnimationsVueEnsemble } from '../animations/vue-ensemble.js?v=9.16';

initialiserMiseEnPage({ pageCourante: 'vue-ensemble' });
const racine = document.getElementById('vue-ensemble-racine');
monterPageVueEnsemble(racine);
monterSuiviRole(document.getElementById('bandeau-role-ensemble'), null, resume => {
  actualiserRoleVueEnsemble(racine, resume);
});
initialiserAnimationsVueEnsemble(racine);
