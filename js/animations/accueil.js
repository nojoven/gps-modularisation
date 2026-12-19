/** Accueil et modularisation. Les séquences au bouton ont leur propre contrôleur. */
import { fondreAuDefilement } from './fondu.js?v=9.28';
import { ciblesAccueil } from './accueil-recettes.js?v=9.28';

/** Anime les seuls éléments initialement hors écran. */
export function initialiserAnimationsAccueil(racine) {
  fondreAuDefilement(racine, ciblesAccueil);
}
