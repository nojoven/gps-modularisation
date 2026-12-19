/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE « VUE D'ENSEMBLE » (vue-ensemble.html)
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte l'habillage commun (en-tête, fil d'Ariane, pied, sommaire, boutons
 *  haut/bas), le contenu de la page Vue d'ensemble et ses animations uniques.
 */

import { aApproche } from '../vues/approche.js?v=9.27';
import { initialiserMiseEnPage, rejoindreAncre } from '../vues/mise-en-page.js?v=9.27';
import { monterEntreeVueEnsemble } from '../vues/entree-vue-ensemble.js?v=9.27';

const navigation = initialiserMiseEnPage({ pageCourante: 'vue-ensemble' });
const racine = document.getElementById('vue-ensemble-racine');
monterEntreeVueEnsemble(racine);
const [
  { monterPageVueEnsemble, actualiserRoleVueEnsemble },
  { monterSuiviRole },
  { initialiserAnimationsVueEnsemble }
] = await Promise.all([
  import('../vues/vue-ensemble.js?v=9.27'),
  import('../vues/suivi-role.js?v=9.27'),
  import('../animations/vue-ensemble.js?v=9.27')
]);
monterPageVueEnsemble(racine);
const section = racine.querySelector('#couloirs');
let suivreCouloir;
let role;
aApproche(section, async () => {
  const { initialiserCouloirs } = await import('../animations/couloirs.js?v=9.27');
  suivreCouloir = initialiserCouloirs(section);
  suivreCouloir(role);
});
monterSuiviRole(document.getElementById('bandeau-role-ensemble'), null, resume => {
  role = resume?.role.id ?? null;
  suivreCouloir?.(role);
  actualiserRoleVueEnsemble(racine, resume);
});
initialiserAnimationsVueEnsemble(racine);

rejoindreAncre(navigation);
