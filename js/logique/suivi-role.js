/** Navigation dans les interventions d'un rôle, dans l'ordre du processus. */
import { phaseParId } from './navigation.js?v=9.33';

const VUE_ENSEMBLE = { url: 'vue-ensemble.html#logigramme-complet' };

/**
 * Situe la lecture dans les étapes du rôle, y compris entre deux interventions.
 * @param {object|null} resume Résultat de resumerRole.
 * @param {string|null} idPhase Phase visitée, ou null pour Vue d'ensemble.
 * @param {number|null} numero Étape ouverte dans la phase, si elle existe.
 * @returns {object|null} Étapes de la page et destinations du bandeau, ou null sans suivi.
 */
export function calculerSuiviRole(resume, idPhase, numero = null) {
  if (!resume) return null;
  const etapes = resume.etapesPrincipales;
  // La vue finale permet de revenir à la dernière étape ou de reprendre au début.
  if (idPhase === null) {
    return { etapes, precedente: etapes.at(-1), suivante: etapes[0], courante: null };
  }

  const phase = phaseParId(idPhase);
  if (!phase) return null;
  const courante = phase.etapes.includes(numero) ? numero : null;
  // En tête de phase, la première intervention de cette phase est encore à visiter.
  const debut = phase.etapes[0];
  return {
    etapes: etapes.filter(etape => etape.phaseId === phase.id),
    precedente: etapes.findLast(etape => etape.numero < (courante ?? debut)),
    suivante: etapes.find(etape => courante ? etape.numero > courante : etape.numero >= debut) ?? VUE_ENSEMBLE,
    courante
  };
}
