/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE « LA MODULARISATION » (modularisation.html)
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte l'en-tête, le fil d'Ariane et le pied communs, la vue éclatée des
 *  briques modulaires, la route fusionnée avec « Où suis-je ? », la section
 *  sombre « Ce qui change pour vous », le départ vers Cadrer et les animations
 *  uniques au défilement.
 */

import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=9.1';
import { monterSectionsConcepts } from '../vues/accueil-concepts.js?v=9.1';
import { monterSectionRouteEtRole } from '../vues/accueil-roles.js?v=9.1';
import { monterSectionCeQuiChange } from '../vues/accueil-innopia.js?v=9.1';
import { initialiserAnimationsAccueil } from '../animations/accueil.js?v=9.1';

initialiserMiseEnPage({ pageCourante: 'modularisation' });
monterSectionsConcepts(document.getElementById('modularisation-concepts'));
monterSectionRouteEtRole(document.getElementById('modularisation-route-role'));
monterSectionCeQuiChange(document.getElementById('modularisation-ce-qui-change'));
initialiserAnimationsAccueil(document.getElementById('contenu-principal'));
