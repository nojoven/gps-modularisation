/**
 * ============================================================================
 *  LOGIQUE DE PROPAGATION D'UN RETARD (ALERTE TRAFIC) — INNOPIA
 * ============================================================================
 *  Fonction pure (sans DOM) montrant la dépendance séquentielle des étapes
 *  1 à 20 : un retard sur une étape décale, comme des dominos, toutes les
 *  étapes suivantes jusqu'à la mise en exploitation (étape 20), sans jamais
 *  contourner un poste de contrôle ni inventer de durée ou de date.
 */

import { ETAPES, PHASES } from '../../donnees/processus.js?v=9.37';
import { phaseDeLEtape } from './navigation.js?v=9.37';

/**
 * Calcule l'effet domino d'un retard pris sur une étape de l'itinéraire
 * principal (étapes 1 à 20). Aucune durée ni date n'est calculée : seul
 * l'ordre de dépendance est modélisé.
 *
 * @param {number|string} numeroEtape Numéro de l'étape mise en retard (1 à 20).
 * @param {object} [sources={}] Sources injectables pour les tests.
 * @param {Array<object>} [sources.etapes=ETAPES] Liste complète des étapes.
 * @param {Array<object>} [sources.phases=PHASES] Liste complète des phases.
 * @returns {object|null} État de propagation ou `null` si numéro hors périmètre principal.
 */
export function propagerRetard(
  numeroEtape,
  { etapes = ETAPES, phases = PHASES } = {}
) {
  const origine = Number(numeroEtape);
  if (!Number.isInteger(origine) || origine < 1 || origine > 20) {
    return null;
  }

  const principales = etapes
    .filter((e) => e.numero >= 1 && e.numero <= 20)
    .sort((a, b) => a.numero - b.numero);

  const toutesEtapes = principales.map((etape) => {
    const phase = phaseDeLEtape(etape.numero, phases);
    let etat = 'normale';
    let rangDomino = 0;

    if (etape.numero === origine) {
      etat = 'en-retard';
      rangDomino = 0;
    } else if (etape.numero > origine) {
      etat = 'impactee';
      rangDomino = etape.numero - origine;
    }

    return {
      numero: etape.numero,
      intitule: etape.intitule.replace(/\s*\n\s*/g, ' — ').trim(),
      phaseId: phase ? phase.id : null,
      phaseNumero: phase ? phase.numero : null,
      phaseNom: phase ? phase.nom : '',
      estPointDeControle: Boolean(etape.estPointDeControle),
      etat,
      rangDomino
    };
  });

  const etapesAvant = toutesEtapes.filter((e) => e.etat === 'normale');
  const etapesImpactees = toutesEtapes.filter((e) => e.etat === 'impactee');
  const controlesImpactes = toutesEtapes
    .filter((e) => e.numero >= origine && e.estPointDeControle)
    .map((e) => e.numero);

  const idsPhasesImpactees = new Set(
    toutesEtapes
      .filter((e) => e.numero >= origine && e.phaseId)
      .map((e) => e.phaseId)
  );
  const phasesImpactees = phases
    .filter((p) => p.perimetrePrincipal && idsPhasesImpactees.has(p.id))
    .map((p) => p.nom);

  const nbImpactees = etapesImpactees.length;
  // Le tableau inclut le poste d'origine, la phrase ne décrit que la suite.
  const postesSuivants = controlesImpactes.filter(numero => numero > origine).length;
  const suite = nbImpactees === 1 ? "l'étape suivante" : `les ${nbImpactees} étapes suivantes`;
  const resume =
    nbImpactees === 0
      ? "Un retard à l'étape 20 repousse directement la mise en exploitation."
      : `Un retard à l'étape ${origine} se répercute sur ${suite} jusqu'à l'arrivée (étape 20), y compris sur ${postesSuivants} poste${postesSuivants > 1 ? 's' : ''} de contrôle.`;

  return {
    etapeOrigine: origine,
    toutesEtapes,
    etapesAvant,
    etapesImpactees,
    controlesImpactes,
    phasesImpactees,
    resume
  };
}
