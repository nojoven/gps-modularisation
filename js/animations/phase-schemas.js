/** Schémas de phase et logigrammes, lisibles avant tout défilement. */
import { fondreAuDefilement } from './fondu.js?v=9.34';

/** Anime seulement les éléments qui arrivent dans la fenêtre. */
export function animerSchemasPhase(racine) {
  fondreAuDefilement(racine,
    '.logi-element, [data-schema-element], [data-code-jeton], .exemple-niveau');
}
