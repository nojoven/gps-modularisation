/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE « VUE D'ENSEMBLE » (vue-ensemble.html)
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte l'habillage commun (en-tête, fil d'Ariane, pied, sommaire, boutons
 *  haut/bas), le contenu de la page Vue d'ensemble et ses animations uniques.
 */

import { initialiserCouloirs } from '../animations/couloirs.js?v=9.21';
import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=9.21';
import { monterSuiviRole } from '../vues/suivi-role.js?v=9.21';
import { monterPageVueEnsemble, actualiserRoleVueEnsemble } from '../vues/vue-ensemble.js?v=9.21';
import { initialiserAnimationsVueEnsemble } from '../animations/vue-ensemble.js?v=9.21';

initialiserMiseEnPage({ pageCourante: 'vue-ensemble' });
const racine = document.getElementById('vue-ensemble-racine');
monterPageVueEnsemble(racine);
const suivreCouloir = initialiserCouloirs(racine.querySelector('#couloirs'));
monterSuiviRole(document.getElementById('bandeau-role-ensemble'), null, resume => {
  suivreCouloir(resume?.role.id ?? null);
  actualiserRoleVueEnsemble(racine, resume);
});
initialiserAnimationsVueEnsemble(racine);
