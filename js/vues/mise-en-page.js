/**
 * ============================================================================
 *  ASSEMBLAGE DE LA MISE EN PAGE COMMUNE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Point d'entrée unique appelé par les sept pages pour monter l'en-tête fixe,
 *  le fil d'Ariane (pages de phase), le pied de page sombre, les boutons
 *  haut/bas de page et le sommaire latéral.
 */

import { monterEnteteEtAriane } from './entete.js?v=9.1';
import { monterPiedDePage } from './pied-page.js?v=9.1';
import { monterNavigationDefilement } from './defilement.js?v=9.1';
import { monterSommairePage } from './sommaire.js?v=9.1';

/**
 * Initialise l'ensemble de l'habillage commun d'une page du site.
 *
 * @param {{pageCourante: string}} options `'accueil'` ou id de phase (`cadrer`…).
 */
export function initialiserMiseEnPage({ pageCourante }) {
  document.body.classList.toggle('page-phase', pageCourante !== 'accueil');
  monterEnteteEtAriane({ pageCourante });
  monterPiedDePage({ pageCourante });
  monterNavigationDefilement();
  monterSommairePage({ pageCourante });
}
