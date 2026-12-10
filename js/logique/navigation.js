/**
 * ============================================================================
 *  LOGIQUE DE NAVIGATION — GPS DE LA MODULARISATION INNOP'IA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour parcourir les phases, leurs étapes,
 *  les rôles et les adresses des six pages du site.
 */

import {
  PHASES,
  ETAPES,
  ROLES,
  DESTINATAIRES_COLLECTIFS
} from '../../donnees/processus.js';

/**
 * Adresses relatives des pages associées à chaque identifiant de phase.
 * Le site ne comporte que six pages HTML : accueil + 5 phases principales.
 * Les étapes 21 à 24 (« Mettre à jour ») vivent en section de fin sur Intégrer.
 */
export const URLS_PHASES = Object.freeze({
  cadrer: 'phase-1-cadrer.html',
  concevoir: 'phase-2-concevoir.html',
  identifier: 'phase-3-identifier.html',
  produire: 'phase-4-produire.html',
  integrer: 'phase-5-integrer.html',
  'mettre-a-jour': 'phase-5-integrer.html#apres-arrivee'
});

/**
 * Renvoie uniquement les cinq phases du périmètre principal (étapes 1 à 20).
 *
 * @param {Array<object>} [phases=PHASES] Liste des phases du processus.
 * @returns {Array<object>} Les phases principales dans l'ordre du logigramme.
 */
export function phasesPrincipales(phases = PHASES) {
  return phases.filter((phase) => phase.perimetrePrincipal === true);
}

/**
 * Recherche une phase par son identifiant (`cadrer`, `concevoir`, etc.)
 * ou par sa clé Excel (`CADRER`, `CONCEVOIR`, etc.).
 *
 * @param {string} idOuCle Identifiant ou clé Excel de la phase.
 * @param {Array<object>} [phases=PHASES] Liste des phases du processus.
 * @returns {object|null} La phase correspondante ou `null` si introuvable.
 */
export function phaseParId(idOuCle, phases = PHASES) {
  if (typeof idOuCle !== 'string' || idOuCle.trim() === '') {
    return null;
  }
  const normalise = idOuCle.trim().toLowerCase();
  return (
    phases.find(
      (phase) =>
        phase.id.toLowerCase() === normalise ||
        phase.cleExcel.toLowerCase() === normalise
    ) ?? null
  );
}

/**
 * Renvoie les étapes appartenant à une phase donnée, dans l'ordre croissant.
 *
 * @param {string} idOuClePhase Identifiant (`cadrer`) ou clé Excel (`CADRER`).
 * @param {Array<object>} [etapes=ETAPES] Liste complète des étapes.
 * @param {Array<object>} [phases=PHASES] Liste complète des phases.
 * @returns {Array<object>} Étapes de la phase (tableau vide si phase inconnue).
 */
export function etapesDeLaPhase(
  idOuClePhase,
  etapes = ETAPES,
  phases = PHASES
) {
  const phase = phaseParId(idOuClePhase, phases);
  if (!phase) {
    return [];
  }
  const numerosAttendus = new Set(phase.etapes);
  return etapes
    .filter((etape) => numerosAttendus.has(etape.numero))
    .sort((a, b) => a.numero - b.numero);
}

/**
 * Renvoie la phase principale qui précède la phase demandée.
 *
 * @param {string} idPhase Identifiant de la phase courante.
 * @param {Array<object>} [phases=PHASES] Liste complète des phases.
 * @returns {object|null} Phase précédente ou `null` pour la première / inconnue.
 */
export function phasePrecedente(idPhase, phases = PHASES) {
  const principales = phasesPrincipales(phases);
  const cible = phaseParId(idPhase, principales);
  if (!cible) {
    return null;
  }
  const index = principales.findIndex((phase) => phase.id === cible.id);
  return index > 0 ? principales[index - 1] : null;
}

/**
 * Renvoie la phase principale qui suit la phase demandée.
 *
 * @param {string} idPhase Identifiant de la phase courante.
 * @param {Array<object>} [phases=PHASES] Liste complète des phases.
 * @returns {object|null} Phase suivante ou `null` pour la dernière / inconnue.
 */
export function phaseSuivante(idPhase, phases = PHASES) {
  const principales = phasesPrincipales(phases);
  const cible = phaseParId(idPhase, principales);
  if (!cible) {
    return null;
  }
  const index = principales.findIndex((phase) => phase.id === cible.id);
  return index >= 0 && index < principales.length - 1
    ? principales[index + 1]
    : null;
}

/**
 * Recherche une étape par son numéro (entier ou chaîne numérique).
 *
 * @param {number|string} numero Numéro d'étape (1 à 24).
 * @param {Array<object>} [etapes=ETAPES] Liste complète des étapes.
 * @returns {object|null} L'étape correspondante ou `null` si introuvable.
 */
export function etapeParNumero(numero, etapes = ETAPES) {
  const valeur = Number(numero);
  if (!Number.isInteger(valeur) || valeur <= 0) {
    return null;
  }
  return etapes.find((etape) => etape.numero === valeur) ?? null;
}

/**
 * Retrouve la phase à laquelle appartient un numéro d'étape donné.
 *
 * @param {number|string} numero Numéro d'étape (1 à 24).
 * @param {Array<object>} [phases=PHASES] Liste complète des phases.
 * @returns {object|null} La phase correspondante ou `null` si introuvable.
 */
export function phaseDeLEtape(numero, phases = PHASES) {
  const valeur = Number(numero);
  if (!Number.isInteger(valeur) || valeur <= 0) {
    return null;
  }
  return phases.find((phase) => phase.etapes.includes(valeur)) ?? null;
}

/**
 * Renvoie l'URL relative d'une phase (ou de l'ancre d'une étape si précisée).
 *
 * @param {string} idPhase Identifiant de la phase.
 * @param {number|null} [numeroEtape=null] Numéro d'étape optionnel pour l'ancre.
 * @returns {string|null} Chemin relatif vers la page ou `null` si phase inconnue.
 */
export function urlDeLaPhase(idPhase, numeroEtape = null) {
  if (typeof idPhase !== 'string') {
    return null;
  }
  const base = URLS_PHASES[idPhase.trim().toLowerCase()];
  if (!base) {
    return null;
  }
  if (numeroEtape !== null && numeroEtape !== undefined) {
    const num = Number(numeroEtape);
    if (Number.isInteger(num) && num > 0) {
      const fichier = base.split('#')[0];
      return `${fichier}#etape-${num}`;
    }
  }
  return base;
}

/**
 * Recherche un rôle officiel (avec sa couleur du logigramme) ou un
 * destinataire collectif par identifiant.
 *
 * @param {string} idRole Identifiant du rôle (ex. `pilote`, `equipe-projet`).
 * @param {Array<object>} [roles=ROLES] Liste des rôles officiels.
 * @param {Array<object>} [collectifs=DESTINATAIRES_COLLECTIFS] Destinataires collectifs.
 * @returns {object|null} Objet rôle ou destinataire, ou `null` si inconnu.
 */
export function roleParId(
  idRole,
  roles = ROLES,
  collectifs = DESTINATAIRES_COLLECTIFS
) {
  if (typeof idRole !== 'string' || idRole.trim() === '') {
    return null;
  }
  const normalise = idRole.trim().toLowerCase();
  return (
    roles.find((role) => role.id === normalise) ??
    collectifs.find((dest) => dest.id === normalise) ??
    null
  );
}
