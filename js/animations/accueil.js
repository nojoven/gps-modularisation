/** Accueil et modularisation. Les séquences au bouton ont leur propre contrôleur. */
import { fondreAuDefilement } from './fondu.js?v=9.34';
import { ciblesAccueil } from './accueil-recettes.js?v=9.34';

/** Anime les seuls éléments initialement hors écran. */
export function initialiserAnimationsAccueil(racine) {
  fondreAuDefilement(racine, ciblesAccueil);
}
