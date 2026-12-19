/** Sélection temporaire de la route, indépendante du suivi dans les phases. */

import { etapeParNumero, phaseDeLEtape, phaseParId, urlDeLaPhase } from './navigation.js?v=9.28';
import { resumerRole, rolesDeLaPhase, rolesDeLEtape } from './roles.js?v=9.28';

/**
 * Remplace la sélection ou la désactive si la même cible est sollicitée.
 * @param {object|null} precedente Dernière sélection.
 * @param {'etape'|'role'|'phase'} type Nature du bouton.
 * @param {number|string} id Numéro ou identifiant officiel.
 * @returns {object|null} Sélection et ses correspondances, ou aucun choix.
 */
export function basculerSelection(precedente, type, id) {
  if (precedente && precedente.type === type && String(precedente.id) === String(id)) return null;

  if (type === 'etape') {
    const etape = etapeParNumero(id);
    if (!etape) return null;
    const phase = phaseDeLEtape(etape.numero);
    return {
      type, id: etape.numero, etape,
      roles: rolesDeLEtape(etape.numero),
      url: urlDeLaPhase(phase.id, etape.numero)
    };
  }
  if (type === 'phase') {
    const phase = phaseParId(id);
    return phase ? { type, id: phase.id, phase, roles: rolesDeLaPhase(phase.id) } : null;
  }
  if (type === 'role') {
    const resume = resumerRole(id);
    return resume ? { type, id: resume.role.id, resume } : null;
  }
  return null;
}
