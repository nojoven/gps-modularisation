/** Entrée et défilement des cinq phases. */
import { fondreAuDefilement } from './fondu.js?v=9.37';
import { animerSchemasPhase } from './phase-schemas.js?v=9.37';

/** Prépare les fiches et les schémas sans masquer la route. */
export function initialiserAnimationsPhase(racine) {
  animerSchemasPhase(racine);
  fondreAuDefilement(racine, '[data-etape-piece], [data-relais-livrable], [data-fiche-ligne]');
}
