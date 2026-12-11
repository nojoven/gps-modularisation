/**
 * ============================================================================
 *  POINT D'ENTRÉE DE LA PAGE D'ACCUEIL (index.html) — GPS INNOPIA
 * ============================================================================
 *  Fichier externe (aucun script en ligne pour respecter la CSP stricte) :
 *  monte l'en-tête/pied communs, la route animée du haut de page, les sections
 *  éditoriales INNOPIA, les concepts en onglets, la route fusionnée avec le
 *  sélecteur de rôle et les animations uniques au défilement.
 */

import { initialiserMiseEnPage } from '../vues/mise-en-page.js?v=8.4';
import { monterRoute, surlignerEtapesRoute } from '../vues/route.js?v=8.4';
import {
  monterSectionsInnopia,
  monterSectionCeQuiChange
} from '../vues/accueil-innopia.js?v=8.4';
import { monterSectionsConcepts } from '../vues/accueil-concepts.js?v=8.4';
import { monterSectionRouteEtRole } from '../vues/accueil-roles.js?v=8.4';
import { initialiserAnimationsAccueil } from '../animations/accueil.js?v=8.4';

const routeHero = document.getElementById('route-hero');

initialiserMiseEnPage({ pageCourante: 'accueil' });
monterRoute(routeHero, { variante: 'hero', animer: true });
monterSectionsInnopia(document.getElementById('accueil-innopia'));
monterSectionsConcepts(document.getElementById('accueil-concepts'));
monterSectionRouteEtRole(document.getElementById('accueil-route-role'), {
  surChangementRole(resume) {
    const numerosPrincipaux = resume ? resume.numerosPrincipaux : [];
    const role = resume ? resume.role : null;
    surlignerEtapesRoute(routeHero, numerosPrincipaux, role);
  }
});
monterSectionCeQuiChange(document.getElementById('accueil-ce-qui-change'));
initialiserAnimationsAccueil(document.getElementById('contenu-principal'));
